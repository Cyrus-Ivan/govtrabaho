import type { Profile } from '@/model/profile';
import { deliverFile } from '@/session/deliver';
import { loadImages } from '../images';
import { exportFileName } from '../fileName';
import { writeWesDocx } from './writeWesDocx';

/** Browser side of the Word export. Loaded only when the user exports. */
export async function exportWesDocx(profile: Profile): Promise<void> {
  const id = profile.declaration.signatureAssetId;
  const images = await loadImages(profile.id, id ? [id] : []);
  const docx = await writeWesDocx(profile, id ? images[id] : undefined);
  await deliverFile(
    new File([docx as BlobPart], exportFileName(profile, 'wes', 'docx'), {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    }),
  );
}
