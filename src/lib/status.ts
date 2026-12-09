export const PIPELINE = [
  "inquiry_received", "under_review", "consultation_scheduled", "site_assessment", "estimate_prepared",
  "proposal_sent", "approved", "project_scheduled", "in_progress", "completed",
] as const;

export const STATUS_LABEL: Record<string, string> = {
  inquiry_received: "Inquiry Received",
  under_review: "Under Review",
  consultation_scheduled: "Consultation Scheduled",
  site_assessment: "Site Assessment",
  estimate_prepared: "Estimate Prepared",
  proposal_sent: "Proposal Sent",
  approved: "Approved",
  project_scheduled: "Project Scheduled",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  lost: "Closed",
  requested: "Requested",
  confirmed: "Confirmed",
  rescheduled: "Rescheduled",
  rejected: "Not available",
};

export function statusTone(s: string) {
  if (["completed", "approved", "confirmed"].includes(s)) return "bg-success/10 text-success border-success/30";
  if (["cancelled", "lost", "rejected"].includes(s)) return "bg-danger/10 text-danger border-danger/30";
  if (["in_progress", "project_scheduled", "rescheduled"].includes(s)) return "bg-gold/15 text-gold-deep border-gold/40";
  return "bg-paper text-charcoal border-line";
}

export const fmtDate = (d?: string | null, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) =>
  d ? new Date(d).toLocaleDateString("en-US", { timeZone: "America/Indiana/Indianapolis", ...opts }) : "—";

export const isoDaysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
