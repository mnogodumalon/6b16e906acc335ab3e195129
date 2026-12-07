import { lookupLabel } from '@/i18n';

// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
/** A raw record URL (applookup reference). NEVER render this directly
 *  in JSX — it is a URL, not a display value. Show the enriched `*Name`
 *  field or resolve it via the entity map instead. Assignable to/from
 *  string everywhere; the `& {}` keeps the alias NAME visible in tsc
 *  error messages (a plain primitive alias gets normalized away). */
export type RecordUrl = string & {};
export type GeoLocation = { lat: number; long: number; info?: string };
/** A geo value as the REST API takes it on WRITE: `info` is required there
 *  (400 illegal_field_value "must contain the key 'info'" without it). A point
 *  nobody named — the device's position, a map click — is named by its
 *  coordinates. Every write path calls this (service, public client); anything
 *  that is not a point passes through untouched. */
export function geoForWire(v: unknown): unknown {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
  const g = v as { lat?: unknown; long?: unknown; info?: unknown };
  if (typeof g.lat !== 'number' || typeof g.long !== 'number') return v;
  if (typeof g.info === 'string' && g.info.trim()) return v;
  return { ...g, info: `${g.lat.toFixed(5)}, ${g.long.toFixed(5)}` };
}

export type AttachmentType = 'file' | 'note' | 'url' | 'json';
export interface Attachment {
  id: string;
  type: AttachmentType;
  label: string | null;
  value: string | null;
  active: boolean;
  createdat?: string | null;
  updatedat?: string | null;
}

export interface AttachmentInput {
  type: AttachmentType;
  label?: string;
  value: string;
  active?: boolean;
}

export interface BauhofTeams {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    teamname?: string;
    ansprechperson_vorname?: string;
    ansprechperson_nachname?: string;
    telefon?: string;
    email?: string;
  };
}

export interface Maengelmeldungen {
  record_id: string;
  /** The API field. */
  created_at: string;
  updated_at: string | null;
  /** Alias of created_at, filled by the read helpers. The API sends
   *  snake_case only — reading `createdat` off a raw record yields
   *  undefined, which type-checks and then crashes at runtime. */
  createdat: string;
  updatedat: string | null;
  fields: {
    kategorie?: LookupValue;
    ort?: GeoLocation; // { lat, long, info }
    ortsbeschreibung?: string;
    beschreibung?: string;
    foto_1?: string;
    foto_2?: string;
    foto_3?: string;
    vorname?: string;
    nachname?: string;
    email?: string;
    einwilligung_email?: boolean;
    vorgangsnummer?: string;
    meldedatum?: string; // Format: YYYY-MM-DD oder ISO String
    status?: LookupValue;
    bauhof_team?: RecordUrl; // applookup -> URL zu 'BauhofTeams' Record
    erledigt_am?: string; // Format: YYYY-MM-DD oder ISO String
    interne_notiz?: string;
  };
}

export const APP_IDS = {
  BAUHOF_TEAMS: '6b16e8e7a1593bc3063aeca5',
  MAENGELMELDUNGEN: '6b16e8f051207e8d3b7b58c7',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'maengelmeldungen': {
    kategorie: [{ key: "schlagloch", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "schlagloch") ?? "Schlagloch"; } }, { key: "strassenlaterne", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "strassenlaterne") ?? "Defekte Straßenlaterne"; } }, { key: "wilder_muell", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "wilder_muell") ?? "Wilder Müll"; } }, { key: "umgestuerzter_baum", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "umgestuerzter_baum") ?? "Umgestürzter Baum"; } }, { key: "spielgeraet", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "spielgeraet") ?? "Defektes Spielgerät"; } }, { key: "beschmierte_wand", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "beschmierte_wand") ?? "Beschmierte Wand"; } }, { key: "gefahr_leib_leben", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "gefahr_leib_leben") ?? "Gefahr für Leib und Leben"; } }, { key: "sonstiges", get label() { return lookupLabel('maengelmeldungen', 'kategorie', "sonstiges") ?? "Sonstiges"; } }],
    status: [{ key: "neu", get label() { return lookupLabel('maengelmeldungen', 'status', "neu") ?? "Neu"; } }, { key: "in_pruefung", get label() { return lookupLabel('maengelmeldungen', 'status', "in_pruefung") ?? "In Prüfung"; } }, { key: "beauftragt", get label() { return lookupLabel('maengelmeldungen', 'status', "beauftragt") ?? "Beauftragt"; } }, { key: "erledigt", get label() { return lookupLabel('maengelmeldungen', 'status', "erledigt") ?? "Erledigt"; } }, { key: "abgelehnt", get label() { return lookupLabel('maengelmeldungen', 'status', "abgelehnt") ?? "Abgelehnt"; } }],
  },
};

// Optimistic LookupValue writes: never re-type a label — resolve the schema
// option instead (its label is a locale-aware getter; falls back to the key).
// WRONG: status: { key: 'offen', label: 'Offen' }   (frozen in one language)
// RIGHT: status: lookupOption('<appKey>', 'status', 'offen')
export function lookupOption(app: string, field: string, key: string): LookupValue {
  return LOOKUP_OPTIONS[app]?.[field]?.find(o => o.key === key) ?? { key, label: key };
}

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'bauhof_teams': {
    'teamname': 'string/text',
    'ansprechperson_vorname': 'string/text',
    'ansprechperson_nachname': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
  },
  'maengelmeldungen': {
    'kategorie': 'lookup/select',
    'ort': 'geo',
    'ortsbeschreibung': 'string/text',
    'beschreibung': 'string/textarea',
    'foto_1': 'file',
    'foto_2': 'file',
    'foto_3': 'file',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'email': 'string/email',
    'einwilligung_email': 'bool',
    'vorgangsnummer': 'string/text',
    'meldedatum': 'date/datetimeminute',
    'status': 'lookup/select',
    'bauhof_team': 'applookup/select',
    'erledigt_am': 'date/date',
    'interne_notiz': 'string/textarea',
  },
};

export const HUB_TOPOLOGY: Record<string, { field: string; entity: string }[]> = {
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreateBauhofTeams = StripLookup<BauhofTeams['fields']>;
export type CreateMaengelmeldungen = StripLookup<Maengelmeldungen['fields']>;