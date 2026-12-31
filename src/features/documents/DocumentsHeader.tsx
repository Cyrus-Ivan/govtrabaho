import { useTranslation } from 'react-i18next';
import { ToolHeader } from '@/components/layout/ToolHeader';

/** Width and side padding shared by the documents page header and its content, so they line up. */
export const DOCS_CONTAINER = 'mx-auto w-full max-w-5xl px-4 sm:px-6';

/** Header of the documents page. */
export function DocumentsHeader() {
  const { t } = useTranslation();
  return <ToolHeader title={t('docs.toolName')} container={DOCS_CONTAINER} />;
}
