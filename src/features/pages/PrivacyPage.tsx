import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { deleteAllData } from '@/lib/profiles';
import { clearPrefs } from '@/lib/prefs';
import { useSession } from '@/stores/session';
import { BackHome } from './BackHome';

export function PrivacyPage() {
  const { t } = useTranslation();
  const reset = useSession((s) => s.reset);
  const [done, setDone] = useState(false);

  const sections = [
    ['privacy.dataTitle', 'privacy.dataBody'],
    ['privacy.prefsTitle', 'privacy.prefsBody'],
    ['privacy.analyticsTitle', 'privacy.analyticsBody'],
    ['privacy.securityTitle', 'privacy.securityBody'],
  ] as const;

  const onDelete = async () => {
    if (!globalThis.confirm(t('privacy.deleteConfirm'))) return;
    await deleteAllData();
    clearPrefs();
    reset();
    setDone(true);
  };

  return (
    <main className="container-page max-w-3xl py-8 sm:py-12">
      <BackHome section="privacy" />
      <h1 className="mb-2 text-3xl font-bold">{t('privacy.title')}</h1>
      <p className="text-support mb-8 text-lg">{t('privacy.lead')}</p>
      <div className="grid gap-6">
        {sections.map(([title, body]) => (
          <section key={title}>
            <h2 className="mb-1 text-lg font-semibold">{t(title)}</h2>
            <p className="text-support">{t(body)}</p>
          </section>
        ))}
        <section className="border-line bg-surface rounded-xl border p-5">
          <h2 className="mb-1 text-lg font-semibold">{t('privacy.deleteTitle')}</h2>
          <p className="text-support mb-4">{t('privacy.deleteBody')}</p>
          <Button
            variant="danger"
            onClick={onDelete}
            leftIcon={<Trash2 className="size-4" aria-hidden />}
          >
            {t('privacy.deleteButton')}
          </Button>
          {done && (
            <p role="status" className="text-success-text mt-3">
              {t('privacy.deleted')}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
