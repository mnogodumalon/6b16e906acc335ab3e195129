/**
 * designs — how each planned public page LOOKS, as data (public-page-design).
 *
 * Decided by the plan's design call from the owner's words and drawn by a renderer per shape
 * (`@/components/public/DesignedVote`, `@/components/public/DesignedEntry`); the page's workings are its generated hook
 * (`@/lib/journey/pages/<Page>`). A new look is new data here — no page code changes.
 */
export interface VoteDesign {
  /** a plain title block, or an invitation: a tinted band, the occasion first */
  head: 'plain' | 'invitation';
  /** a short line above the heading */
  eyebrow: string;
  /** the sentence under the heading ('' = the page's own description) */
  lead: string;
  /** fields of the link record shown in the head, in order */
  facts: string[];
  /** the sentence above the options */
  question: string;
  /** everybody's answers side by side · one large card per option · a dense list with a bar */
  options: 'matrix' | 'cards' | 'list';
  /** how the others show on an option */
  people: 'names' | 'count' | 'hidden';
  /** the visitor's name before the options or after them */
  names: 'first' | 'last';
  /** choice key → the page's own word for it */
  choiceLabels: Record<string, string>;
  send: string;
  thanks: string;
  another: string;
  /** the closed page: the result as the page, or the table with a note */
  closed: 'result' | 'table';
  closedTitle: string;
  closedNote: string;
}

/** slug → the design of a VOTING page. Empty when the plan has no such page. */
export const DESIGNS: Record<string, VoteDesign> = {};

/** How a page where a visitor makes ONE entry looks (shape `entry`). Decided by the plan's
 *  design call; what the page does not have (a fact, a field, a list, a code) is taken out. */
export interface EntryDesign {
  /** a plain title block, or an invitation: a tinted band, the occasion first */
  head: 'plain' | 'invitation';
  /** a short line above the heading */
  eyebrow: string;
  /** the sentence under the heading ('' = the page's own description) */
  lead: string;
  /** fields of the link record shown in the head, in order */
  facts: string[];
  /** the record the visitor answers about: its title large as the page's question · a card above the form */
  subject: 'statement' | 'card';
  /** the sentence above the form */
  question: string;
  /** every visitor field, in the page's order (the design orders, it never drops one) */
  fields: string[];
  /** field → the page's label / placeholder for it ('' or absent = the structure's label, none) */
  labels: Record<string, string>;
  placeholders: Record<string, string>;
  /** '' = the renderer's own words */
  send: string;
  thanks: string;
  another: string;
  /** the device code after sending: shown (the visitor finds the entry again) or not */
  code: 'show' | 'hide';
  /** the entries so far: the list · their number · nothing */
  entries: 'list' | 'count' | 'hidden';
  /** the form in steps (each with its heading and fields, every visitor field in exactly one); [] = one card */
  steps: Array<{ title: string; fields: string[] }>;
  /** a last step „Alles richtig?“ before the send */
  review: boolean;
}

/** slug → the design of an ENTRY page. Empty when the plan has no such page. */
export const ENTRY_DESIGNS: Record<string, EntryDesign> = {
  "meldung-abgeben": {
    "head": "plain",
    "eyebrow": "",
    "lead": "Schaden entdeckt? Tippen Sie den Ort auf der Karte an und beschreiben Sie kurz, was los ist.",
    "facts": [],
    "subject": "card",
    "question": "Was ist kaputt und wo?",
    "fields": [
      "kategorie",
      "ort",
      "ortsbeschreibung",
      "beschreibung",
      "foto_1",
      "foto_2",
      "foto_3",
      "vorname",
      "nachname",
      "email",
      "einwilligung_email"
    ],
    "labels": {
      "kategorie": "Was für ein Schaden ist es?",
      "ort": "Ort auf der Karte antippen",
      "ortsbeschreibung": "Ortsbeschreibung",
      "beschreibung": "Kurze Beschreibung",
      "foto_1": "Foto 1 (freiwillig)",
      "foto_2": "Foto 2 (freiwillig)",
      "foto_3": "Foto 3 (freiwillig)",
      "vorname": "Vorname (freiwillig)",
      "nachname": "Nachname (freiwillig)",
      "email": "E-Mail (freiwillig)",
      "einwilligung_email": "Ich bin einverstanden, dass meine E-Mail-Adresse zur Rückmeldung gespeichert wird"
    },
    "placeholders": {
      "ortsbeschreibung": "z. B. vor der Grundschule, Ecke Hauptstraße",
      "beschreibung": "Was ist passiert oder kaputt?",
      "vorname": "Ihr Vorname",
      "nachname": "Ihr Nachname",
      "email": "für eine Rückmeldung"
    },
    "send": "Meldung abschicken",
    "thanks": "Danke für Ihre Meldung! Notieren Sie sich Ihre Vorgangsnummer.",
    "another": "Weiteren Schaden melden",
    "code": "hide",
    "entries": "hidden",
    "steps": [
      {
        "title": "Was",
        "fields": [
          "kategorie",
          "beschreibung"
        ]
      },
      {
        "title": "Wo",
        "fields": [
          "ort",
          "ortsbeschreibung"
        ]
      },
      {
        "title": "Fotos",
        "fields": [
          "foto_1",
          "foto_2",
          "foto_3"
        ]
      },
      {
        "title": "Kontakt",
        "fields": [
          "vorname",
          "nachname",
          "email",
          "einwilligung_email"
        ]
      }
    ],
    "review": false
  }
};

/** How a page visitors only READ looks (shape `list`: a directory, a map, the dates). Decided by the plan's
 *  design call, held against the page's columns before the code (`page_hooks.list_design`). */
export interface ListDesign {
  head: 'plain' | 'invitation';
  eyebrow: string;
  lead: string;
  /** cards · a dense list · a map (only a page that lists a place) */
  view: 'cards' | 'list' | 'map';
  /** the field that names a record */
  title: string;
  /** further listed fields, in order */
  details: string[];
  /** listed choice fields a visitor narrows by */
  filters: string[];
  /** a search box over the listed text fields */
  search: boolean;
  /** the sentence when nothing is to show ('' = the renderer's own) */
  empty: string;
}

/** slug → the design of a LIST page. Empty when the plan has no such page. */
export const LIST_DESIGNS: Record<string, ListDesign> = {
  "meldungen-karte": {
    "head": "invitation",
    "eyebrow": "Gemeinsam für unseren Ort",
    "lead": "Alle gemeldeten Schäden auf einen Blick. Schauen Sie hier nach, bevor Sie etwas melden, oder suchen Sie mit Ihrer Vorgangsnummer den Stand Ihrer Meldung.",
    "view": "map",
    "title": "kategorie",
    "details": [
      "beschreibung",
      "ortsbeschreibung",
      "meldedatum",
      "status",
      "vorgangsnummer"
    ],
    "filters": [
      "kategorie",
      "status"
    ],
    "search": true,
    "empty": "Aktuell ist keine Meldung auf der Karte."
  }
};

/**
 * A page's design as an ORDERED BLOCK LIST (S1c of the building-block design). Today every page has one
 * block — its shape's design from the maps above (the data); the list is derived from them. `custom` is the
 * reserved place for a section an agent writes behind a fixed contract — nothing draws it yet.
 */
export type DesignBlock =
  | { type: 'vote'; design: VoteDesign }
  | { type: 'entry'; design: EntryDesign }
  | { type: 'list'; design: ListDesign }
  | { type: 'display'; entity: string; design: DisplayDesign }
  | { type: 'custom'; component: string };

/** How a DISPLAY LIST looks (K1: a list the visitor reads next to the page's main part). */
export interface DisplayDesign {
  /** the block's heading (the list's name) */
  heading: string;
  /** a dense list · cards */
  view: 'list' | 'cards';
  /** the field that names a record */
  title: string;
  /** the further columns the plan names, in the plan's order */
  details: string[];
  /** the date field the records are ordered by (the door does not sort), null = the time they were made */
  sort: string | null;
  /** the sentence when nothing is to show ('' = the block's own) */
  empty: string;
  /** reference columns shown by NAME: column → the listed entity and its naming field (a list the page reads anyway) */
  refs?: Record<string, { entity: string; title: string }>;
  /** on a page opened for ONE record of its link: the list's reference to that record — only its rows are shown */
  per?: string;
}

/** slug → the page's display lists, in the plan's order. Empty when no page has one. */
export const DISPLAYS: Record<string, Array<{ entity: string; design: DisplayDesign }>> = {};

/**
 * A designed page as an ORDERED SECTION LIST (A2a of the sections draft, `docs/public-pages/ABSCHNITTE-ENTWURF.md`):
 * the page's parts in drawing order — `DesignedPage` draws the page by it. The words stay in the maps above.
 */
export interface PageSection {
  type: 'custom' | 'overview' | 'subject' | 'pick' | 'fields' | 'children' | 'period' | 'preview' | 'vote' | 'entries' | 'records' | 'review';
  /** the entity the section reads */
  source?: string;
  /** records: directory | display · fields: main | parent */
  role?: string;
  /** fields in steps: what the step asks and its number (1-based) — the entry hook's steps are these */
  fields?: string[];
  step?: number;
  /** custom: the agent block's id, kind and place */
  id?: string;
  kind?: 'input' | 'display';
  place?: 'before' | 'after';
  /** custom display (A5, any page): the lists it shows — the page reads them through its door */
  uses?: string[];
}

/** slug → the page's sections, in drawing order. Empty when no page is designed. */
export const PAGE_SECTIONS: Record<string, PageSection[]> = {
  "meldung-abgeben": [
    {
      "type": "fields",
      "source": "maengelmeldungen",
      "role": "main",
      "fields": [
        "kategorie",
        "beschreibung"
      ],
      "step": 1
    },
    {
      "type": "fields",
      "source": "maengelmeldungen",
      "role": "main",
      "fields": [
        "ort",
        "ortsbeschreibung"
      ],
      "step": 2
    },
    {
      "type": "fields",
      "source": "maengelmeldungen",
      "role": "main",
      "fields": [
        "foto_1",
        "foto_2",
        "foto_3"
      ],
      "step": 3
    },
    {
      "type": "fields",
      "source": "maengelmeldungen",
      "role": "main",
      "fields": [
        "vorname",
        "nachname",
        "email",
        "einwilligung_email"
      ],
      "step": 4
    }
  ],
  "meldungen-karte": [
    {
      "type": "records",
      "source": "maengelmeldungen",
      "role": "directory"
    }
  ]
};

/** slug → the page's blocks, in drawing order. */
const MAIN_BLOCKS: Record<string, DesignBlock[]> = {
  ...Object.fromEntries(Object.entries(DESIGNS).map(([slug, design]) => [slug, [{ type: 'vote' as const, design }]])),
  ...Object.fromEntries(Object.entries(ENTRY_DESIGNS).map(([slug, design]) => [slug, [{ type: 'entry' as const, design }]])),
  ...Object.fromEntries(Object.entries(LIST_DESIGNS).map(([slug, design]) => [slug, [{ type: 'list' as const, design }]])),
};
export const PAGE_BLOCKS: Record<string, DesignBlock[]> = Object.fromEntries(Object.entries(MAIN_BLOCKS).map(([slug, blocks]) => [
  slug, [...blocks, ...(DISPLAYS[slug] ?? []).map(d => ({ type: 'display' as const, entity: d.entity, design: d.design }))],
]));
