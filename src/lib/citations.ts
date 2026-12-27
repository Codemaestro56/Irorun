// Nigerian law report citation shapes. Format check only; existence is checked against the DB.
const PATTERNS = [
  /^\(\d{4}\)\s\d+\s(NWLR|SCNJ|FWLR|NLR)\s\(Pt\.\s\d+\)\s\d+$/i,
  /^\(\d{4}\)\sLPELR-\d+\((SC|CA|HC)\)$/i,
];
export const isValidCitationFormat = (c: string) => PATTERNS.some((r) => r.test(c.trim()));
