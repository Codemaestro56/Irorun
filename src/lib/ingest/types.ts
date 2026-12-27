import type { ProviderId } from "../settings";

// One normalised record, whatever the source looked like.
export interface IngestRecord {
  externalId: string; title: string; citation: string | null; court: string; year: number;
  jurisdiction: string; subject: string | null; headnote: string | null; body: string; sourceUrl: string | null;
}
export interface FetchOpts { limit: number; key: string | null; query?: string }
export interface Connector {
  id: string; name: string; description: string;
  provider?: ProviderId;   // set when the connector needs an API key from Settings
  url: string; licenceNote: string; attribution: string;
  fetch(o: FetchOpts): Promise<IngestRecord[]>;
}
