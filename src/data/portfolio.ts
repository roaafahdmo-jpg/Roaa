export type ProjectId =
  | 'seminar'
  | 'podcast'
  | 'logo'
  | 'content-writing'
  | 'content-creation';

export type GalleryProjectId = Exclude<ProjectId, 'content-creation'>;

export type ContentSlotId = 'vertVideo' | 'horizVideo' | 'vertImage';

export interface ProjectConfig {
  id: ProjectId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  featured?: boolean;
}

export interface ContentMediaSlot {
  id: ContentSlotId;
  kind: 'video' | 'image';
  label: string;
  aspectLabel: string;
  uploadHint: string;
  title: string;
  description: string;
  posterUrl?: string;
  mediaUrl?: string;
  fileName?: string;
  isCustom?: boolean;
  durationSec?: number;
}

export interface GalleryImageItem {
  id: string;
  src: string;
  name: string;
  isCustom?: boolean;
}

export const PROFILE = {
  brand: 'ROAA',
  firstName: 'ROAA',
  lastName: 'FAHAD',
  fullName: 'Roaa Fahad',
  role: 'Marketing Specialist',
  location: 'Riyadh, SA',
  email: 'Roaa.fahd.mo@gmail.com',
  whatsappHref: 'https://wa.me/966500794068',
  aboutText:
    'Creativity is where every great story begins. Passionate about communication, marketing, and content creation, I believe that impactful ideas have the power to inspire and connect people. Through storytelling, branding, and strategic thinking, I strive to create meaningful experiences that leave a lasting impression. This portfolio reflects my journey, creativity, and commitment to delivering work that makes an impact.',
};

export const PROJECTS_CONFIG: ProjectConfig[] = [
  {
    id: 'seminar',
    index: '01',
    title: 'SEMINAR',
    subtitle: 'Event coverage, stage direction & storytelling',
    description:
      'Strategic presentation architecture, stage storytelling, and promotional communication designed for seminars, workshops, and keynote events.',
  },
  {
    id: 'podcast',
    index: '02',
    title: 'PODCAST',
    subtitle: 'Audio-visual identity, episodes & promotion',
    description:
      'Show positioning, episode scripting, studio production direction, and multi-channel launch clips built to grow loyal listenership.',
  },
  {
    id: 'logo',
    index: '03',
    title: 'LOGO',
    subtitle: 'Minimalist marks & cohesive brand identities',
    description:
      'Research-driven mark exploration, balanced geometric proportions, and concise visual guidelines crafted for print and digital touchpoints.',
  },
  {
    id: 'content-writing',
    index: '04',
    title: 'CONTENT WRITING',
    subtitle: 'Campaign copy, articles & editorial scripts',
    description:
      'Clear, culturally resonant copy across social campaigns, landing pages, newsletters, and editorial scripts translating strategy into voice.',
  },
  {
    id: 'content-creation',
    index: '05',
    title: 'CONTENT CREATION',
    subtitle: 'Vertical video (9:16), horizontal film (16:9) & portrait still',
    description:
      'Dedicated visual showcase pairing short-form vertical reels, widescreen brand storytelling films, and editorial campaign photography.',
    featured: true,
  },
];

export const DEFAULT_CONTENT_SLOTS: ContentMediaSlot[] = [
  {
    id: 'vertVideo',
    kind: 'video',
    label: 'Vertical Video',
    aspectLabel: '9:16 Portrait',
    uploadHint: 'Click or drag 9:16 video (MP4, MOV, WebM)',
    title: 'Vertical Reel',
    description: 'Short-form social campaign video framed for vertical feeds.',
  },
  {
    id: 'horizVideo',
    kind: 'video',
    label: 'Horizontal Video',
    aspectLabel: '16:9 Landscape',
    uploadHint: 'Click or drag 16:9 video (MP4, MOV, WebM)',
    title: 'Widescreen Video',
    description: 'Landscape campaign film.',
  },
  {
    id: 'vertImage',
    kind: 'image',
    label: 'Vertical Image',
    aspectLabel: '9:16 Portrait',
    uploadHint: 'Click or drag portrait image (JPG, PNG, WEBP)',
    title: 'Portrait Photo',
    description: 'Vertical campaign still image.',
  },
];

export const DEFAULT_GALLERIES: Record<GalleryProjectId, GalleryImageItem[]> = {
  seminar: [],
  podcast: [],
  logo: [],
  'content-writing': [],
};

export const SKILLS_LIST: string[] = [
  'Google Analytics',
  'Adobe Photoshop',
  'Adobe Illustrator',
  'Mailchimp',
  'Canva',
  'PowerPoint',
  'Word',
  'Excel',
  'HubSpot',
  'Meta',
  'Google Sheets',
];

export const MARQUEE_ITEMS: string[] = [
  'CONTENT CREATION',
  'BRAND STRATEGY',
  'SEMINAR',
  'PODCAST',
  'LOGO DESIGN',
  'CONTENT WRITING',
  'STORYTELLING',
  'DIGITAL MARKETING',
];
