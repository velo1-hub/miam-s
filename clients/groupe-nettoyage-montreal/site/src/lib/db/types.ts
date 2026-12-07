import type { SlotKind } from "../availability";

// ---------- Public-site entities (existing) ----------
export type LeadType = "quote" | "contact" | "career" | "assistant" | "booking";
/** Sales pipeline, left to right. */
export type LeadStatus = "new" | "contacted" | "walkthrough" | "quoted" | "won" | "lost";
export interface Lead {
  id: string; created_at: string; updated_at?: string | null; locale: "fr" | "en"; type: LeadType;
  name: string; email: string; phone?: string | null; message?: string | null;
  service?: string | null; segment?: string | null; source?: string | null;
  quote?: Record<string, unknown> | null; meta?: Record<string, unknown> | null;
  status: LeadStatus;
  company?: string | null; assigned_to?: string | null; next_action_at?: string | null; next_action?: string | null;
  client_id?: string | null; lost_reason?: string | null; value_monthly?: number | null;
}
export type BookingStatus = "confirmed" | "cancelled" | "completed" | "no_show";
export interface Booking {
  id: string; ref: string; created_at: string; lead_id?: string | null; locale: "fr" | "en";
  kind: SlotKind; service: string; date: string; slot_start: string; slot_end: string;
  name: string; email: string; phone: string; address: string; company?: string | null; notes?: string | null;
  price_min?: number | null; price_max?: number | null; quote?: Record<string, unknown> | null;
  status: BookingStatus; client_id?: string | null; outcome?: string | null; assigned_to?: string | null;
}
export interface Review { id: string; author: string; rating: number; text: string; source: string; date: string; locale: "fr" | "en" | "both"; url?: string | null }

// ---------- Operations entities ----------
export interface Row { id: string; created_at: string; updated_at?: string | null }

export type ClientStatus = "prospect" | "active" | "paused" | "churned";
export interface Client extends Row {
  name: string; contact_name: string; email: string; phone?: string | null;
  billing_address?: string | null; billing_email?: string | null; notes?: string | null;
  status: ClientStatus; portal_token: string; lead_id?: string | null; source?: string | null;
  payment_terms_days?: number | null; language: "fr" | "en";
}
export interface Site extends Row {
  client_id: string; name: string; address: string; service: string; sqft?: number | null;
  access_notes?: string | null; contact_name?: string | null; contact_phone?: string | null; floors?: number | null; active: boolean;
}
export type StaffRole = "owner" | "manager" | "cleaner";
export interface Staff extends Row {
  name: string; phone?: string | null; email?: string | null; role: StaffRole; pin_hash?: string | null; active: boolean; color: string; notes?: string | null;
}
export type QuoteStatus = "draft" | "sent" | "accepted" | "declined" | "expired";
export interface Quote extends Row {
  number: string; client_id: string; site_id: string; lead_id?: string | null; service: string;
  frequency_label: string; days: number[]; start_time: string; duration_h: number; visits_per_month: number;
  per_visit: number; monthly: number; billing: "per_visit" | "monthly"; tasks: string[]; notes?: string | null; internal_notes?: string | null;
  status: QuoteStatus; valid_until: string; sent_at?: string | null; accepted_at?: string | null; declined_reason?: string | null; contract_id?: string | null;
}
export type ContractStatus = "active" | "paused" | "ended";
export interface Contract extends Row {
  client_id: string; site_id: string; quote_id?: string | null; service: string;
  days: number[]; start_time: string; duration_h: number; staff_ids: string[];
  per_visit: number; monthly: number; billing: "per_visit" | "monthly"; tasks: string[];
  start_date: string; end_date?: string | null; status: ContractStatus; notes?: string | null; frequency_label: string;
}
export type VisitStatus = "scheduled" | "in_progress" | "done" | "missed" | "cancelled";
export interface VisitTask { label: string; done: boolean }
export interface VisitPhoto { url: string; caption?: string | null; at: string }
export interface Visit extends Row {
  contract_id?: string | null; client_id: string; site_id: string; date: string; start: string; end: string;
  staff_ids: string[]; status: VisitStatus; tasks: VisitTask[]; photos: VisitPhoto[]; notes?: string | null;
  started_at?: string | null; completed_at?: string | null; report_sent_at?: string | null; rating?: number | null; one_off: boolean; label?: string | null;
}
export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "void";
export interface InvoiceLine { label: string; qty: number; unit: number; amount: number }
export interface Invoice extends Row {
  number: string; client_id: string; period_start: string; period_end: string; lines: InvoiceLine[];
  subtotal: number; gst: number; qst: number; total: number; status: InvoiceStatus; due_date: string;
  issued_at?: string | null; paid_at?: string | null; notes?: string | null; credit?: number | null;
}
export type IssueStatus = "open" | "in_progress" | "fixed" | "credited" | "dismissed";
export interface Issue extends Row {
  client_id: string; site_id?: string | null; visit_id?: string | null; title: string; description?: string | null;
  status: IssueStatus; reported_at: string; due_at: string; resolved_at?: string | null; resolution?: string | null; reported_by: "client" | "team" | "office";
}
export interface Note extends Row { entity_type: "lead" | "client" | "site" | "contract" | "visit" | "invoice" | "issue" | "quote"; entity_id: string; body: string; author: string }
export interface Event extends Row { type: string; entity_type: string; entity_id: string; summary: string; actor: string }
export interface Settings extends Row {
  company_name: string; company_address: string; company_phone: string; company_email: string; neq?: string | null; gst_number?: string | null; qst_number?: string | null;
  gst_rate: number; qst_rate: number; payment_terms_days: number; quote_validity_days: number; reminder_hours_before: number;
  quote_prefix: string; invoice_prefix: string; seq_quote: number; seq_invoice: number; default_start_time: string; report_footer?: string | null;
}

export type TableName = "leads" | "bookings" | "reviews" | "clients" | "sites" | "staff" | "quotes" | "contracts" | "visits" | "invoices" | "issues" | "notes" | "events" | "settings";
export interface TableTypes {
  leads: Lead; bookings: Booking; reviews: Review; clients: Client; sites: Site; staff: Staff; quotes: Quote; contracts: Contract;
  visits: Visit; invoices: Invoice; issues: Issue; notes: Note; events: Event; settings: Settings;
}
export interface ListOpts<T> { where?: Partial<T>; orderBy?: keyof T & string; desc?: boolean; limit?: number; /** inclusive range on one column */ range?: { col: keyof T & string; from?: string; to?: string } }
export interface Repo<T extends { id: string }> {
  list(opts?: ListOpts<T>): Promise<T[]>;
  get(id: string): Promise<T | null>;
  insert(row: Omit<T, "id" | "created_at"> & { id?: string }): Promise<T>;
  update(id: string, patch: Partial<T>): Promise<T | null>;
  remove(id: string): Promise<boolean>;
}

export interface DB {
  createLead(l: Omit<Lead, "id" | "created_at" | "status">): Promise<Lead>;
  listLeads(limit?: number): Promise<Lead[]>;
  createBooking(b: Omit<Booking, "id" | "created_at">): Promise<Booking>;
  listBookings(opts?: { from?: string; to?: string; limit?: number }): Promise<Booking[]>;
  findBooking(ref: string, email: string): Promise<Booking | null>;
  cancelBooking(ref: string, email: string): Promise<Booking | null>;
  listReviews(): Promise<Review[]>;
  /** Generic access to every table, used by the management system. */
  table<N extends TableName>(name: N): Repo<TableTypes[N]>;
}
