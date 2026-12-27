import type { DeepStrings } from '../types';
import type en from '../en/signature';

const signature: DeepStrings<typeof en> = {
  signature: {
    photoTitle: 'Litrato (ID picture)',
    photoGuide:
      'Gumamit ng bagong ID picture: passport-size, kinunan sa loob ng huling 6 na buwan, puti at payak ang background, at walang filter o edit.',
    photoSize: 'Ang form na {{year}} ay humihingi ng litratong 4.5 cm × 3.5 cm (passport-size).',
    photoSize2017: 'Ang form na 2017 ay humihingi ng litratong 3.5 cm × 4.5 cm (passport size).',
    photoAlt: 'Ang iyong ID picture',
    noPhoto: 'Wala pang litrato',
    replaceNote: 'Kapag nag-upload o kumuha ka ng bagong litrato, papalitan nito ang nasa itaas.',
    upload: 'Mag-upload ng litrato',
    takePhoto: 'Kumuha ng litrato',
    removePhoto: 'Alisin ang litrato',
    photoSaved: 'Na-save ang litrato.',
    photoRemoved: 'Inalis ang litrato.',
    cameraView: 'Kuha ng camera',
    cameraTip:
      'Humarap sa camera sa maliwanag na lugar, sa harap ng payak na puting pader. Panatilihing tuwid ang ulo.',
    capture: 'Kunan',
    switchCamera: 'Palitan ang camera',
    cancel: 'Kanselahin',
    cameraFailed:
      'Hindi mabuksan ang camera. Payagan ang camera sa iyong browser, o mag-upload na lang ng litrato.',
    cropTitle: 'I-crop ang iyong litrato',
    cropHint:
      'I-drag at i-zoom ang litrato para mapuno ng iyong ulo at itaas ng balikat ang kuwadro. Sa keyboard, gamitin ang arrow keys para igalaw at + o − para mag-zoom.',
    cropArea: 'Kuwadro ng pag-crop. Igalaw gamit ang arrow keys; mag-zoom gamit ang plus at minus.',
    zoom: 'Zoom',
    usePhoto: 'Gamitin ang litratong ito',
    saving: 'Sine-save…',
    wrongType: 'Pumili ng larawang JPEG, PNG o WebP.',
    tooLarge: 'Masyadong malaki ang larawang ito. Pumili ng mas maliit sa 25 MB.',
    unreadable: 'Hindi mabuksan ang larawang ito. Sumubok ng iba.',
    saveFailed: 'Hindi ma-save ang larawan sa browser na ito. Pakisubukan ulit.',
    signatureTitle: 'Lagda',
    eSignatureOk:
      'Tumatanggap ang form na {{year}} ng e-signature. Ilalagay ito sa mga kahon ng lagda sa bawat pahina.',
    wetSignature2017:
      'Sa form na 2017, inaasahan ang wet signature: pumirma gamit ang tinta sa naka-print na form. Puwede ka pa ring maglagay ng e-signature dito kung tinatanggap ito ng ahensiya.',
    signatureAlt: 'Ang iyong lagda',
    padLabel: 'Pirmahan',
    padHint:
      'Pumirma sa loob ng kahon gamit ang mouse, daliri o pen. Keyboard ang gamit mo? Mag-upload na lang ng larawan ng iyong lagda.',
    undo: 'I-undo',
    clear: 'Burahin',
    saveSignature: 'I-save ang lagda',
    uploadSignature: 'Mag-upload ng larawan ng iyong lagda',
    uploadSignatureHint:
      'Pumirma sa payak na puting papel gamit ang madilim na pen, saka kunan ito nang malinaw. Kusang aalisin ang puting background.',
    replaceSignature: 'Palitan ang lagda',
    removeSignature: 'Alisin ang lagda',
    signatureSaved: 'Na-save ang lagda.',
    signatureRemoved: 'Inalis ang lagda.',
    noInk:
      'Walang nakitang lagda sa larawang ito. Pumirma gamit ang madilim na pen sa puting papel at subukan ulit.',
    emptyPad: 'Pumirma muna sa loob ng kahon.',
  },
  issues: {},
};

export default signature;
