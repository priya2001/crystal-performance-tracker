export type UserRole = 'manager' | 'employee';

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  title: string;
}

export interface Review {
  id: string;
  employee_id: string;
  employee_name: string;
  manager_id: string;
  manager_name: string;
  review_month: string; // YYYY-MM
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  average_score?: number;
  comment: string;
  created_at: string;
}

export interface ReviewCoachResult {
  aligned: boolean;
  alignment_status: 'aligned' | 'mild_mismatch' | 'mismatch';
  alignment_note: string;
  polished_comment: string;
  suggested_focus: string;
}

export interface GrowthPlanResult {
  trajectory_headline: string;
  summary: string;
  strengths: string[];
  watch_area: string;
  action_steps: {
    title: string;
    detail: string;
    target_dimension: 'Output Quality' | 'Attendance' | 'Teamwork' | 'Overall';
  }[];
}

export interface TeamPulseResult {
  pulse_headline: string;
  team_summary: string;
  strongest_dimension: string;
  attention_dimension: string;
  priority_checkins: {
    employee_name: string;
    reason: string;
    talking_point: string;
  }[];
}
