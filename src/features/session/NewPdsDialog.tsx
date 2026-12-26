import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useOpenDocument } from '@/features/documents/navigation';
import { VersionLabel } from '@/features/wizard/VersionLabel';
import { PDS_VERSIONS, type PdsVersionId } from '@/forms/versions';
import { useFileUi } from '@/stores/fileUi';
import { useSession } from '@/stores/session';

/** Asks which version of the form to start; choosing one opens the new document. */
export function NewPdsDialog() {
  const { t } = useTranslation();
  const close = useFileUi((s) => s.close);
  const startNew = useSession((s) => s.startNew);
  const openDocument = useOpenDocument();
  const [busy, setBusy] = useState(false);

  const create = async (version: PdsVersionId) => {
    setBusy(true);
    const profile = await startNew(version);
    close();
    await openDocument(profile.id);
  };

  return (
    <Modal
      open
      onOpenChange={(open) => !open && close()}
      title={t('version.newTitle')}
      description={t('version.newLead')}
      closeLabel={t('file.close')}
    >
      <ul className="grid grid-cols-1 gap-2">
        {PDS_VERSIONS.map((id) => (
          <li key={id}>
            <button
              type="button"
              disabled={busy}
              onClick={() => void create(id)}
              className="border-line-strong hover:bg-hover flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left disabled:opacity-50"
            >
              <VersionLabel id={id} hint />
              <ChevronRight className="text-support size-5 shrink-0" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
