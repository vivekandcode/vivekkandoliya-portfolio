interface Doc { _id?: string; position?: number }

export interface Settings {
  name: string; role: string; tagline: string; available: string; email: string;
  links: { label: string; href: string }[];
  keyboardTyping?: boolean;
  highlightTitleOnType?: boolean;
}
export interface Skill extends Doc { group: string; name: string }
export interface Project extends Doc {
  title: string; year: string; blurb: string; tech: string[]; live?: string; repo?: string; visible?: boolean;
}
export interface Achievement extends Doc { year: string; title: string; detail: string }
export interface GalleryItem extends Doc { publicId: string; caption?: string }
export interface Review extends Doc { author: string; role?: string; text: string; approved?: boolean }

export interface Content {
  settings: Settings; skills: Skill[]; projects: Project[];
  achievements: Achievement[]; gallery: GalleryItem[]; reviews: Review[];
}
