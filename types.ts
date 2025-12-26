
export type ExperienceType = 
  | 'Iboga' 
  | 'Ibogaine' 
  | 'Peyote' 
  | 'San Pedro (Wachuma)' 
  | 'LSD'
  | 'MDMA'
  | 'Ketamine'
  | 'Other Plant Medicine' 
  | 'Guided Retreat' 
  | 'Breathwork'
  | 'Spiritual Awakening' 
  | 'Life Transition';

export enum Phase {
  Phase1 = 1,
  Phase2 = 2,
  Phase3 = 3,
  Phase4 = 4,
  Phase5 = 5
}

export interface User {
  id: string;
  email: string;
  experience_type: ExperienceType;
  experience_detail?: string;
  core_intention?: string;
  support_circle?: string[]; 
  start_date: string; 
  current_phase: Phase;
  paid_status: 'Free' | 'Subscriber' | 'Founder';
  has_seen_onboarding: boolean;
  is_microdosing: boolean;
}

export interface DailyEntry {
  id: string;
  user_id: string;
  date: string; 
  phase: Phase;
  prompt: string;
  journal_text: string;
  body_scan_note?: string;
  shadow_note?: string;
  glimmer_note?: string;
  daily_symbol?: string;
  did_microdose?: boolean;
  hygiene_completed?: string[];
  grounding_image_url?: string;
}

export interface WeeklySummary {
  id: string;
  user_id: string;
  date_range: string; 
  summary_text: string;
  created_at: string;
}
