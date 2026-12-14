import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Download, FileCheck2, HardDrive, Lock, Share2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { cn } from '@/lib/cn';
import { useFileUi, type ConflictChoice, type FileDialog } from '@/stores/fileUi';
import { useSession } from '@/stores/session';
import { saveAs, type SaveMethod } from '@/session/actions';
import { FileError } from '@/session/codec';
import {
  asDownloadFile,
  canShareFile,
  ensureExtension,
  suggestFileName,
  supportsFileSystemAccess,
} from '@/session/fileSystem';

/** All Open/Save dialogs, driven by the file UI store. Loaded on demand. */
export default function FileDialogs() {
  const dialog = useFileUi((s) => s.dialog);
  if (!dialog) return null;
  switch (dialog.kind) {
    case 'save':
      return <SaveDialog />;
    case 'passphrase':
      return <PassphraseDialog dialog={dialog} />;
    case 'conflict':
      return <ConflictDialog dialog={dialog} />;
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

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (id: string, describedBy: string | undefined) => ReactNode;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
  const describedBy = error || hint ? hintId : undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children(id, describedBy)}
      {(error || hint) && (
        <p
          id={hintId}
          className={cn('mt-1.5 text-sm', error ? 'text-danger-text' : 'text-support')}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

const inputClass =
  'min-h-12 w-full rounded-lg border border-line-strong bg-surface px-3 text-strong focus-visible:border-line-focus';

function SaveDialog() {
  const { t } = useTranslation();
  const onOpenChange = useClose();
  const close = useFileUi((s) => s.close);
  const profile = useSession((s) => s.profile);
  const file = useSession((s) => s.file);
  const [name, setName] = useState(
    () =>
      file?.name ??
      suggestFileName(profile?.personal.name.surname ?? '', profile?.personal.name.firstName ?? ''),
  );
  const [protect, setProtect] = useState(file?.encrypted ?? false);
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<'failed' | 'unsavable' | false>(false);

  const canPick = supportsFileSystemAccess();
  const canShare = useMemo(
    () =>
      canShareFile(asDownloadFile(new Blob(['{}']), 'check.govtrabaho')) &&
      globalThis.matchMedia?.('(pointer: coarse)').matches,
    [],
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
      setFailed(e instanceof FileError && e.code === 'unsavable' ? 'unsavable' : 'failed');
    } finally {
      setBusy(false);
    }
  };

  const primary: SaveMethod = canShare ? 'share' : canPick ? 'picker' : 'download';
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
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <Field label={t('file.save_name')}>
          {(id) => (
            <input
              id={id}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              autoComplete="off"
              spellCheck={false}
            />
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
          <div className="grid gap-3 sm:grid-cols-2">
            <Field
              label={t('file.save_passphrase')}
              hint={t('file.save_passphraseHint')}
              error={passError}
            >
              {(id, describedBy) => (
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
              {(id) => (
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
          {primary !== 'download' && (
            <Button
              variant="outline"
              onClick={() => void run('download')}
              disabled={busy}
              leftIcon={<Download className="size-4" aria-hidden />}
            >
              {t('file.save_download')}
            </Button>
          )}
          <Button
            type="submit"
            disabled={busy}
            leftIcon={
              primary === 'share' ? (
                <Share2 className="size-4" aria-hidden />
              ) : primary === 'picker' ? (
                <HardDrive className="size-4" aria-hidden />
              ) : (
                <Download className="size-4" aria-hidden />
              )
            }
          >
            {busy
              ? t('file.busy')
              : primary === 'share'
                ? t('file.save_share')
                : primary === 'picker'
                  ? t('file.save_picker')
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
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (value) dialog.resolve(value);
        }}
      >
        <Field label={t('file.save_passphrase')} error={wrong ? t('file.pass_wrong') : undefined}>
          {(id, describedBy) => (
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
      id: 'device',
      icon: <HardDrive />,
      title: t('file.conflict_keepDevice'),
      hint: t('file.conflict_keepDeviceHint'),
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
      <ul className="text-support mb-4 grid gap-1 text-sm">
        <li>{t('file.conflict_device', { date: fmt.format(new Date(dialog.deviceUpdatedAt)) })}</li>
        <li>{t('file.conflict_file', { date: fmt.format(new Date(dialog.fileUpdatedAt)) })}</li>
      </ul>
      <div className="grid gap-2">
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
