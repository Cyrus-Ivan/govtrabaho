import type { DeepStrings } from '../types';
import type en from '../en/compare';

const compare: DeepStrings<typeof en> = {
  compare: {
    add: 'Magdagdag ng file',
    count: 'Mga file: {{n}}',
    show: 'Ipakita',
    all: 'Lahat',
    table: 'Magkakatabing file',
    remove: 'Alisin ang {{name}}',
    emptyTitle: 'Tingnan nang magkakatabi ang mga PDS file',
    emptyBody:
      'Magdagdag ng dalawa o higit pang .govtrabaho file, gaya ng mga bersyon ng sarili mong PDS o mga file ng ilang tao. May sariling column ang bawat isa, kaya mababasa mo ang isang bahagi ng form, gaya ng karanasan sa trabaho, sa lahat ng file. Pumili ng maraming file nang sabay o ihulog ang mga ito rito.',
    several:
      'Para pumili ng maraming file nang sabay, pindutin nang matagal ang Ctrl (⌘ sa Mac) o Shift habang kini-click ang mga ito.',
    private:
      'Sa device na ito lang binabasa ang mga file. Hindi ina-upload o sine-save ang mga ito rito, at nakakalimutan kapag umalis ka o ni-refresh ang pahinang ito.',
    note: 'Ipinapakita ang laman ng mga file, nang hindi sinusuri o minamarkahan. Araw/buwan/taon ang mga petsa. Mabubura ang laman kapag ni-refresh ang pahina.',
    notAdded: 'May mga file na hindi naidagdag',
    duplicate: 'Narito na ang file na ito.',
    na: 'N/A',
    blank: 'Walang sagot',
    present: 'Kasalukuyan',
    hours: 'Oras: {{n}}',
    government: 'Serbisyo sa gobyerno',
    private_sector: 'Hindi serbisyo sa gobyerno',
    honors: 'Mga karangalan',
    grade: 'Salary grade at step',
    idNumber: 'ID no.',
    jobs: 'Mga trabaho, pinakabago muna',
    organizations: 'Mga organisasyon, pinakabago muna',
    trainings: 'Mga pagsasanay, pinakabago muna',
    wesJobs: 'Mga trabaho sa sheet',
    accomplishments: 'Mga nagawa',
    signatureOf: 'Pirma ni {{name}}',
  },
};

export default compare;
