import { askDelivery } from '@/stores/fileUi';
import { downloadFile, isIOS, releaseLater } from './fileSystem';

/**
 * Hand a finished file to the user. Most browsers download it right away. Safari's engine on iPhones
 * and iPads ties downloads and the share sheet to a recent tap, which has expired when a file took
 * long to make, so there a dialog asks for a new tap.
 * Resolves to false when the user closed the dialog without taking the file.
 */
export async function deliverFile(file: File): Promise<boolean> {
  if (!isIOS()) {
    downloadFile(file);
    return true;
  }
  const url = URL.createObjectURL(file);
  try {
    return await askDelivery(file, url);
  } finally {
    releaseLater(url);
  }
}
