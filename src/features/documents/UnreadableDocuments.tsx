import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { UnreadableDocument } from '@/lib/profiles';
import { downloadFile } from '@/session/fileSystem';

const repo = () => import('@/lib/profiles');

/**
 * Stored documents this version cannot open. They are listed instead of hidden, so the user can
 * keep their data. `refreshKey` changes whenever the documents were read again.
 */
export function UnreadableDocuments({ refreshKey }: { refreshKey: unknown }) {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState<UnreadableDocument[]>([]);

  useEffect(() => {
    let alive = true;
    repo()
      .then((m) => m.listUnreadable())
      .then((list) => alive && setItems(list))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  if (items.length === 0) return null;
  const date = new Intl.DateTimeFormat(i18n.language === 'fil' ? 'fil-PH' : 'en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const remove = async (id: string) => {
    if (!globalThis.confirm(t('docs.unreadableRemoveConfirm'))) return;
    await (await repo()).deleteProfile(id);
    setItems((list) => list.filter((d) => d.id !== id));
  };

  return (
    <section
      aria-labelledby="unreadable-title"
      className="border-warning-text bg-warning-weak mt-8 grid gap-3 rounded-xl border p-4"
    >
      <h2 id="unreadable-title" className="font-semibold">
        {t('docs.unreadableTitle')}
      </h2>
      <p className="text-sm">{t('docs.unreadableBody')}</p>
      <ul className="grid gap-2">
        {items.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span className="mr-auto">
              {t('docs.unreadableItem', { date: date.format(new Date(d.updatedAt)) })}
            </span>
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Download className="size-4" aria-hidden />}
              onClick={() =>
                downloadFile(
                  new File([JSON.stringify(d.data, null, 2)], `PDS-data-${d.id}.json`, {
                    type: 'application/json',
                  }),
                )
              }
            >
              {t('docs.unreadableDownload')}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              leftIcon={<Trash2 className="size-4" aria-hidden />}
              onClick={() => void remove(d.id)}
            >
              {t('docs.remove')}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
