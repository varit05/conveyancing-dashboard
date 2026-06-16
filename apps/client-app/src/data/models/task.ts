// ============================================================================
// Task Domain Types
// ============================================================================

export type TaskStatus =
  | "not_started"
  | "in_progress"
  | "in_review"
  | "blocked"
  | "completed";

export type TaskCategory =
  | "compliance"
  | "finance"
  | "searches"
  | "legal_review"
  | "enquiries"
  | "exchange_prep"
  | "exchange"
  | "completion"
  | "post_completion";

export interface EnquiryTracker {
  total_raised: number;
  resolved: number;
  outstanding: number;
  last_chased: string;
}

export interface Task {
  id: string;
  case_id: string;
  title: string;
  description: string;
  category: TaskCategory;
  status: TaskStatus;
  assigned_to: string;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  dependencies: string[];
  notes: string;
  blocked_reason?: string;
  enquiries?: EnquiryTracker;
}
