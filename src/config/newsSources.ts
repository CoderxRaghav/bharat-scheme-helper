/**
 * Central registry of every external news / government source the app links to.
 *
 * Editing rules:
 *   - Keep the `id` stable — it is used as a foreign key from news items and
 *     from the reachability health-check.
 *   - `homepage` MUST be a fully-qualified https URL and is what the
 *     link-validator pings.
 *   - `deepLink` is the actual URL shown to the user (may be a sub-page).
 *     If omitted it falls back to `homepage`.
 *   - When a source dies or changes domain, update it in ONE place here.
 */

export type NewsSourceCategory =
  | "identity"
  | "tax"
  | "travel"
  | "welfare"
  | "transport"
  | "health"
  | "food"
  | "pension"
  | "education"
  | "press";

export interface NewsSource {
  id: string;
  name: string;
  homepage: string;
  deepLink?: string;
  category: NewsSourceCategory;
}

export const NEWS_SOURCES = {
  uidai: {
    id: "uidai",
    name: "UIDAI",
    homepage: "https://uidai.gov.in",
    category: "identity",
  },
  incomeTax: {
    id: "incomeTax",
    name: "Income Tax Dept",
    homepage: "https://www.incometax.gov.in",
    deepLink: "https://www.incometax.gov.in/iec/foportal/",
    category: "tax",
  },
  cbdt: {
    id: "cbdt",
    name: "CBDT",
    homepage: "https://www.incometax.gov.in",
    deepLink: "https://www.incometax.gov.in/iec/foportal/",
    category: "tax",
  },
  passportSeva: {
    id: "passportSeva",
    name: "Passport Seva",
    homepage: "https://passportindia.gov.in",
    category: "travel",
  },
  pmKisan: {
    id: "pmKisan",
    name: "Min. of Agriculture",
    homepage: "https://pmkisan.gov.in",
    category: "welfare",
  },
  parivahan: {
    id: "parivahan",
    name: "MoRTH",
    homepage: "https://parivahan.gov.in",
    category: "transport",
  },
  pmjay: {
    id: "pmjay",
    name: "NHA",
    homepage: "https://pmjay.gov.in",
    category: "health",
  },
  nfsa: {
    id: "nfsa",
    name: "Dept. of Food & PD",
    homepage: "https://nfsa.gov.in",
    category: "food",
  },
  nps: {
    id: "nps",
    name: "PFRDA",
    homepage: "https://www.npscra.proteantech.in",
    category: "pension",
  },
  nsp: {
    id: "nsp",
    name: "Min. of Education",
    homepage: "https://scholarships.gov.in",
    category: "education",
  },
  pib: {
    id: "pib",
    name: "Press Information Bureau",
    homepage: "https://pib.gov.in",
    category: "press",
  },
  newsOnAir: {
    id: "newsOnAir",
    name: "News on Air",
    homepage: "https://newsonair.gov.in",
    category: "press",
  },
  indianExpress: {
    id: "indianExpress",
    name: "The Indian Express",
    homepage: "https://indianexpress.com",
    category: "press",
  },
  cnTraveller: {
    id: "cnTraveller",
    name: "Condé Nast Traveller India",
    homepage: "https://www.cntraveller.in",
    category: "travel",
  },
} as const satisfies Record<string, NewsSource>;

export type NewsSourceId = keyof typeof NEWS_SOURCES;

export function getSource(id: NewsSourceId): NewsSource {
  return NEWS_SOURCES[id];
}

export function getSourceUrl(id: NewsSourceId): string {
  const s: NewsSource = NEWS_SOURCES[id];
  return s.deepLink ?? s.homepage;
}

/** Google-News RSS feeds used by the live-news streamer. */
export const LIVE_NEWS_FEEDS: { tag: string; query: string }[] = [
  { tag: "Aadhaar", query: "Aadhaar UIDAI India" },
  { tag: "PAN", query: "PAN card Income Tax India" },
  { tag: "Passport", query: "Passport Seva India" },
  { tag: "Scheme", query: "government scheme India launch deadline" },
  { tag: "Driving Licence", query: "driving licence Parivahan India" },
  { tag: "Ration", query: "ration card PDS India" },
  { tag: "Tax", query: "income tax India ITR CBDT" },
  { tag: "Pension", query: "NPS pension PFRDA India" },
];

export const LIVE_EXAM_FEEDS: { tag: string; query: string }[] = [
  { tag: "UPSC", query: "UPSC notification exam India" },
  { tag: "SSC", query: "SSC exam notification India" },
  { tag: "Banking", query: "IBPS SBI RBI bank exam India" },
  { tag: "Railways", query: "RRB railway exam notification India" },
  { tag: "State PCS", query: "state PSC PCS exam notification India" },
  { tag: "Defence", query: "NDA CDS defence exam India" },
  { tag: "Teaching", query: "CTET TET teaching exam India" },
];
