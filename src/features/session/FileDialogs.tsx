import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Copy,
  Download,
  FileCheck2,
  HardDrive,
  Info,
  Lock,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { Field, inputClass } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { InAppBrowserNote } from '@/components/ui/InAppBrowserNote';
import { Modal } from '@/components/ui/Modal';
import '@/i18n/dialogs';
import { LABEL_MAX } from '@/model/constants';
import { showFileProblem, useFileUi, type ConflictChoice, type FileDialog } from '@/stores/fileUi';
import { useSession } from '@/stores/session';
import { saveAs, type SaveMethod } from '@/session/actions';
import { FileError } from '@/session/codec';
import { FILE_EXTENSION } from '@/session/format';
import {
  asDownloadFile,
  canShareFile,
  ensureExtension,
  fileBaseName,
  isIOS,
  shareFile,
  stripExtension,
  supportsFileSystemAccess,
} from '@/session/fileSystem';
import { NewPdsDialog } from './NewPdsDialog';

/** The New, Open and Save dialogs, driven by the file UI store. Loaded on demand. */
export default function FileDialogs() {
  const dialog = useFileUi((s) => s.dialog);
  if (!dialog) return null;
  switch (dialog.kind) {
    case 'new':
      return <NewPdsDialog />;
    case 'save':
      return <SaveDialog />;
    case 'passphrase':
      return <PassphraseDialog dialog={dialog} />;
    case 'conflict':
      return <ConflictDialog dialog={dialog} />;
    case 'ready':
      return <ReadyDialog dialog={dialog} />;
    case 'error':
      return <ErrorDialog dialog={dialog} />;
  }
}

function useClose() {
  const close = useFileUi((s) => s.close);
  return (open: boolean) => {
    if (!open) close();
  };
}

function SaveDialog() {
  const { t } = useTranslation();
  const onOpenChange = useClose();
  const close = useFileUi((s) => s.close);
  const profile = useSession((s) => s.profile);
  const file = useSession((s) => s.file);
  // The document name is the file name. Only the name is edited; the extension is fixed.
  const [name, setName] = useState(() => (profile ? fileBaseName(profile) : ''));
  const [protect, setProtect] = useState(file?.encrypted ?? false);
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<'failed' | 'unsavable' | false>(false);

  const canPick = supportsFileSystemAccess();
  // There the file is made first; sharing or downloading it follows in the "ready" dialog.
  const ios = isIOS();
  const canShare = useMemo(
    () =>
      !ios &&
      canShareFile(asDownloadFile(new Blob(['{}']), 'check.govtrabaho')) &&
      globalThis.matchMedia?.('(pointer: coarse)').matches,
    [ios],
  );

  const passError =
    protect && submitted
      ? pass.length < 8
        ? t('file.save_tooShort')
        : pass !== confirm
          ? t('file.save_mismatch')
          : undefined
      : undefined;

  const run = async (method: SaveMethod) => {
    setSubmitted(true);
    if (protect && (pass.length < 8 || pass !== confirm)) return;
    setBusy(true);
    setFailed(false);
    try {
      const ok = await saveAs({
        name: ensureExtension(name),
        passphrase: protect ? pass : undefined,
        method,
      });
      if (ok) close();
    } catch (e) {
      // On iPhones the "ready" dialog has replaced this one by now.
      if (useFileUi.getState().dialog?.kind !== 'save') showFileProblem('save-failed');
      setFailed(e instanceof FileError && e.code === 'unsavable' ? 'unsavable' : 'failed');
    } finally {
      setBusy(false);
    }
  };

  // Phones share to Drive, Files or Messenger; elsewhere a download is the main action.
  const primary: SaveMethod = canShare ? 'share' : 'download';
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void run(primary);
  };

  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={t('file.save_title')}
      description={t('file.save_lead')}
      closeLabel={t('file.close')}
    >
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-4" noValidate>
        <Field label={t('file.save_name')}>
          {({ id }) => (
            <div className="border-line-strong bg-surface focus-within:border-line-focus focus-within:outline-line-focus flex min-h-12 w-full min-w-0 items-center rounded-lg border focus-within:outline-2 focus-within:outline-offset-[-1px]">
              <input
                id={id}
                value={name}
                maxLength={LABEL_MAX}
                onChange={(e) => setName(stripExtension(e.target.value))}
                className="text-strong placeholder:text-disabled w-0 min-w-0 flex-1 bg-transparent py-2 pl-3 outline-none"
                autoComplete="off"
                spellCheck={false}
                aria-describedby={`${id}-ext`}
              />
              <span id={`${id}-ext`} className="text-support shrink-0 pr-3 pl-0.5 select-none">
                {FILE_EXTENSION}
              </span>
            </div>
          )}
        </Field>

        <label className="border-line flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3">
          <input
            type="checkbox"
            checked={protect}
            onChange={(e) => setProtect(e.target.checked)}
            className="size-5 accent-[var(--color-kapwa-brand-600)]"
          />
          <Lock className="text-support size-4" aria-hidden />
          <span className="text-sm font-semibold">{t('file.save_protect')}</span>
        </label>

        {protect && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label={t('file.save_passphrase')}
              hint={t('file.save_passphraseHint')}
              error={passError}
            >
              {({ id, describedBy }) => (
                <input
                  id={id}
                  type="password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  className={inputClass}
                  autoComplete="new-password"
                  aria-describedby={describedBy}
                  aria-invalid={!!passError}
                />
              )}
            </Field>
            <Field label={t('file.save_confirm')}>
              {({ id }) => (
                <input
                  id={id}
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={inputClass}
                  autoComplete="new-password"
                />
              )}
            </Field>
          </div>
        )}

        <div className="text-support flex gap-2 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <div>
            <p className="text-strong font-semibold">{t('file.save_aboutTitle')}</p>
            <p>{t('file.save_aboutBody')}</p>
          </div>
        </div>

        <InAppBrowserNote />
        <p className="bg-warning-weak text-strong flex gap-2 rounded-lg p-3 text-sm">
          <ShieldAlert className="text-warning-text mt-0.5 size-4 shrink-0" aria-hidden />
          {t('file.save_warning')}
        </p>

        {failed && (
          <p role="alert" className="text-danger-text text-sm">
            {t(failed === 'unsavable' ? 'file.save_unsavable' : 'file.save_failed')}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          <Button variant="ghost" onClick={close} disabled={busy}>
            {t('file.cancel')}
          </Button>
          {primary === 'share' && (
            <Button
              variant="outline"
              onClick={() => void run('download')}
              disabled={busy}
              leftIcon={<Download className="size-4" aria-hidden />}
            >
              {t('file.save_download')}
            </Button>
          )}
          {primary === 'download' && canPick && (
            <Button
              variant="transparent"
              onClick={() => void run('picker')}
              disabled={busy}
              leftIcon={<HardDrive className="size-4" aria-hidden />}
            >
              {t('file.save_picker')}
            </Button>
          )}
          <Button
            type="submit"
            disabled={busy}
            leftIcon={
              primary === 'share' ? (
                <Share2 className="size-4" aria-hidden />
              ) : (
                <Download className="size-4" aria-hidden />
              )
            }
          >
            {busy
              ? t('file.busy')
              : primary === 'share'
                ? t('file.save_share')
                : ios
                  ? t('file.save_create')
                  : t('file.save_download')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function PassphraseDialog({ dialog }: { dialog: Extract<FileDialog, { kind: 'passphrase' }> }) {
  const { t } = useTranslation();
  const onOpenChange = useClose();
  const [value, setValue] = useState('');
  const wrong = dialog.attempt > 0;
  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={t('file.pass_title')}
      description={t('file.pass_lead', { name: dialog.fileName })}
      closeLabel={t('file.close')}
    >
      <form
        className="grid grid-cols-1 gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (value) dialog.resolve(value);
        }}
      >
        <Field label={t('file.save_passphrase')} error={wrong ? t('file.pass_wrong') : undefined}>
          {({ id, describedBy }) => (
            <input
              id={id}
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={inputClass}
              autoComplete="current-password"
              autoFocus
              aria-describedby={describedBy}
              aria-invalid={wrong}
            />
          )}
        </Field>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          <Button variant="ghost" onClick={() => dialog.resolve(null)}>
            {t('file.cancel')}
          </Button>
          <Button
            type="submit"
            disabled={!value}
            leftIcon={<Lock className="size-4" aria-hidden />}
          >
            {t('file.pass_open')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ConflictDialog({ dialog }: { dialog: Extract<FileDialog, { kind: 'conflict' }> }) {
  const { t, i18n } = useTranslation();
  const onOpenChange = useClose();
  const fmt = new Intl.DateTimeFormat(i18n.language === 'fil' ? 'fil-PH' : 'en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const choices: Array<{ id: ConflictChoice; icon: ReactNode; title: string; hint: string }> = [
    {
      id: 'file',
      icon: <FileCheck2 />,
      title: t('file.conflict_useFile'),
      hint: t('file.conflict_useFileHint'),
    },
    {
      id: 'browser',
      icon: <HardDrive />,
      title: t('file.conflict_keepBrowser'),
      hint: t('file.conflict_keepBrowserHint'),
    },
    {
      id: 'copy',
      icon: <Copy />,
      title: t('file.conflict_copy'),
      hint: t('file.conflict_copyHint'),
    },
  ];
  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={t('file.conflict_title')}
      description={t('file.conflict_lead', { name: dialog.fileName })}
      closeLabel={t('file.close')}
      modalOnly
    >
      <ul className="text-support mb-4 grid grid-cols-1 gap-1 text-sm">
        <li>
          {t('file.conflict_browser', { date: fmt.format(new Date(dialog.browserUpdatedAt)) })}
        </li>
        <li>{t('file.conflict_file', { date: fmt.format(new Date(dialog.fileUpdatedAt)) })}</li>
      </ul>
      <div className="grid grid-cols-1 gap-2">
        {choices.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => dialog.resolve(c.id)}
            className="border-line-strong hover:border-line-brand hover:bg-brand-weak flex min-h-14 items-start gap-3 rounded-xl border p-3 text-left"
          >
            <span className="text-brand-text mt-0.5 [&>svg]:size-5" aria-hidden>
              {c.icon}
            </span>
            <span>
              <span className="block font-semibold">{c.title}</span>
              <span className="text-support block text-sm">{c.hint}</span>
            </span>
          </button>
        ))}
      </div>
    </Modal>
  );
}

/** iPhones and iPads: the file is made, and a tap here shares or downloads it (see `deliver.ts`). */
function ReadyDialog({ dialog }: { dialog: Extract<FileDialog, { kind: 'ready' }> }) {
  const { t } = useTranslation();
  const { file, url, resolve } = dialog;
  const [downloaded, setDownloaded] = useState(false);
  const [refused, setRefused] = useState(false);
  const canShare = !refused && canShareFile(file);
  const share = async () => {
    // Nothing may be awaited before this: the share sheet needs this very tap.
    const result = await shareFile(file);
    if (result === 'shared') resolve(true);
    // When cancelled, the dialog stays for another try.
    if (result === 'refused') setRefused(true);
  };
  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) resolve(downloaded);
      }}
      title={t('file.ready_title')}
      description={file.name}
      closeLabel={t('file.close')}
      modalOnly
    >
      <div className="grid grid-cols-1 gap-4">
        <p className="text-support text-sm" role="status">
          {downloaded
            ? t('file.ready_downloaded')
            : refused
              ? t('file.ready_refused')
              : t(canShare ? 'file.ready_lead' : 'file.ready_leadDownload')}
        </p>
        <InAppBrowserNote />
        <div className="grid grid-cols-1 gap-2">
          {canShare && (
            <Button
              onClick={() => void share()}
              leftIcon={<Share2 className="size-4" aria-hidden />}
            >
              {t('file.save_share')}
            </Button>
          )}
          {/* A real link: the browser starts the download from the tap itself. */}
          <a
            href={url}
            download={file.name}
            onClick={() => setDownloaded(true)}
            className={buttonClasses(canShare ? 'outline' : 'primary')}
          >
            <Download className="size-4" aria-hidden />
            {t('file.save_download')}
          </a>
          {downloaded && (
            <Button variant="ghost" onClick={() => resolve(true)}>
              {t('file.ready_done')}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

function ErrorDialog({ dialog }: { dialog: Extract<FileDialog, { kind: 'error' }> }) {
  const { t } = useTranslation();
  const onOpenChange = useClose();
  const close = useFileUi((s) => s.close);
  const isSave = dialog.problem === 'save-failed';
  return (
    <Modal
      open
      onOpenChange={onOpenChange}
      title={isSave ? t('file.save_failed') : t('file.error_title')}
      closeLabel={t('file.close')}
    >
      <p role="alert" className="mb-5">
        {t(`file.error_${dialog.problem}`)}
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
        {dialog.problem === 'newer-version' && (
          <Button variant="outline" onClick={() => globalThis.location.reload()}>
            {t('file.error_refresh')}
          </Button>
        )}
        <Button onClick={close}>{t('file.close')}</Button>
      </div>
    </Modal>
  );
}
