interface Doc { _id?: string; position?: number }

export interface LiveSchedule {
  enabled: boolean;
  start: string;
  end: string;
  days: number[];
}

export interface StatusTag {
  id: string;
  label: string;
  show: boolean;
  live: boolean;
  schedule?: LiveSchedule;
}

export interface ColorConfig {
  logo: string[];
  nameTitle: string[];
  projectHover: string[];
  emailHover: string[];
  navHover: string;
  skillHover: string;
  globalBackground: string;
}

export interface Settings {
  name: string; role: string; tagline: string; available: string; email: string;
  logoText?: string;
  links: { label: string; href: string }[];
  keyboardTyping?: boolean;
  highlightTitleOnType?: boolean;
  statusTags?: StatusTag[];
  colors?: Partial<ColorConfig>;
  skillsTitle?: string;
  projectsTitle?: string;
  achievementsTitle?: string;
  resumeTitle?: string;
  contactTitle?: string;
  footerName?: string;
  footerTagline?: string;
}
export interface Skill extends Doc {
  group: string;
  name: string;
  iconUrl?: string;
  iconPublicId?: string;
}
export interface ProjectRepo {
  label: string;
  url: string;
}

export interface Project extends Doc {
  title: string;
  year: string;
  blurb: string;
  tech: string[];
  live?: string;
  repo?: string;
  repos?: ProjectRepo[];
  visible?: boolean;
}
export interface Achievement extends Doc { year: string; title: string; detail: string }
export interface GalleryItem extends Doc { publicId: string; caption?: string }
export interface ResumeItem extends Doc {
  label: string;
  fileName: string;
  publicId: string;
  url: string;
  resourceType?: string;
  visible?: boolean;
}
export interface Review extends Doc { author: string; role?: string; text: string; approved?: boolean }

export interface Content {
  settings: Settings; skills: Skill[]; projects: Project[];
  achievements: Achievement[]; gallery: GalleryItem[]; resumes: ResumeItem[]; reviews: Review[];
}
