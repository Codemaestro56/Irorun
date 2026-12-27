export type Court = string; // SC, CA, HC for Nigeria; UKSC, UKPC, ... for other jurisdictions
export interface Judgment {
  id: string; title: string; citation: string | null; court: Court;
  year: number; judge: string | null; subject: string | null;
  headnote: string | null; body: string | null;
  pdf_path?: string | null; is_test?: boolean; source_url?: string | null;
  sources?: { name: string; url: string | null; attribution: string | null } | null;
}
