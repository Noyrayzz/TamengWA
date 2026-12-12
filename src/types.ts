export type InputMode = 'image' | 'audio' | 'text';

export type RiskLevel = 'BAHAYA' | 'WASPADA' | 'PERLU_VERIFIKASI';

export type RedFlagSeverity = 'TINGGI' | 'SEDANG' | 'RENDAH';

export interface RedFlagItem {
  id: string;
  title: string;
  explanation: string;
  manipulationTactic: string;
  severity: RedFlagSeverity;
  /** Normalized [ymin, xmin, ymax, xmax] in 0..1000 coordinate space for image scans */
  box_2d?: [number, number, number, number];
}

export interface EmergencyStep {
  id: string;
  title: string;
  detail: string;
  officialContact?: string;
}

export interface WaReplies {
  keSesepuh: string;
  keGrupRT: string;
  singkatPadat: string;
}

export interface TamengAnalysisResult {
  riskLevel: RiskLevel;
  riskScore: number;
  scamCategory: string;
  headline: string;
  summaryForElderly: string;
  audioTranscript?: string;
  redFlags: RedFlagItem[];
  emergencyChecklist: EmergencyStep[];
  waReplies: WaReplies;
  iascReportDraft: string;
  disclaimer: string;
}

export interface AnalyzeApiResponse {
  result: TamengAnalysisResult;
  model: string;
  analyzedAt: string;
}

export interface ScanHistoryItem {
  id: string;
  createdAt: string;
  mode: InputMode;
  label: string;
  previewImage?: string;
  previewText?: string;
  audioDurationSec?: number;
  result: TamengAnalysisResult;
  model: string;
}

export interface OfficialContact {
  id: string;
  name: string;
  shortLabel: string;
  category: 'otoritas' | 'bank' | 'darurat';
  phone?: string;
  url?: string;
  urlLabel?: string;
  description: string;
}

export const VERIFIED_OFFICIAL_CONTACTS: OfficialContact[] = [
  {
    id: 'iasc-ojk',
    name: 'IASC OJK (Indonesia Anti-Scam Centre)',
    shortLabel: 'IASC OJK · 157',
    category: 'otoritas',
    phone: '157',
    url: 'https://iasc.ojk.go.id',
    urlLabel: 'iasc.ojk.go.id',
    description: 'Pusat pelaporan & pemblokiran cepat dana penipuan transaksi keuangan.',
  },
  {
    id: 'komdigi',
    name: 'Komdigi Aduan Konten',
    shortLabel: 'Komdigi · aduankonten.id',
    category: 'otoritas',
    url: 'https://aduankonten.id',
    urlLabel: 'aduankonten.id',
    description: 'Pelaporan tautan phishing, file .apk berbahaya, dan poster hoaks.',
  },
  {
    id: 'cekrekening',
    name: 'CekRekening.id Komdigi',
    shortLabel: 'CekRekening · cekrekening.id',
    category: 'otoritas',
    url: 'https://cekrekening.id',
    urlLabel: 'cekrekening.id',
    description: 'Periksa dan laporkan nomor rekening terduga tindak penipuan.',
  },
  {
    id: 'polisi',
    name: 'Polri Call Center Darurat',
    shortLabel: 'Polisi · 110',
    category: 'darurat',
    phone: '110',
    description: 'Layanan darurat kepolisian 24 jam (bebas pulsa).',
  },
  {
    id: 'bca',
    name: 'HaloBCA',
    shortLabel: 'HaloBCA · 1500888',
    category: 'bank',
    phone: '1500888',
    description: 'Blokir kartu ATM, m-Banking, atau lapor transaksi tidak sah BCA.',
  },
  {
    id: 'bri',
    name: 'Contact BRI',
    shortLabel: 'BRI · 1500017',
    category: 'bank',
    phone: '1500017',
    description: 'Blokir rekening, kartu debit, dan BRImo resmi Bank BRI.',
  },
  {
    id: 'mandiri',
    name: 'Mandiri Call',
    shortLabel: 'Mandiri · 14000',
    category: 'bank',
    phone: '14000',
    description: 'Blokir kartu atau akun Livin’ by Mandiri resmi Bank Mandiri.',
  },
  {
    id: 'bni',
    name: 'BNI Call',
    shortLabel: 'BNI · 1500046',
    category: 'bank',
    phone: '1500046',
    description: 'Pengamanan darurat rekening dan wondr/BNI Mobile Banking.',
  },
  {
    id: 'bsi',
    name: 'BSI Call',
    shortLabel: 'BSI · 14040',
    category: 'bank',
    phone: '14040',
    description: 'Layanan darurat pemblokiran akun dan kartu Bank Syariah Indonesia.',
  },
];
