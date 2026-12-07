/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "meldung-abgeben": {
    "slug": "meldung-abgeben",
    "shape": "entry",
    "frame": {
      "link": null
    },
    "sources": [],
    "creates": [
      {
        "role": "main",
        "entity": "maengelmeldungen",
        "fields": [
          {
            "key": "kategorie",
            "required": true
          },
          {
            "key": "ort",
            "required": true
          },
          {
            "key": "ortsbeschreibung",
            "required": false
          },
          {
            "key": "beschreibung",
            "required": true
          },
          {
            "key": "foto_1",
            "required": false
          },
          {
            "key": "foto_2",
            "required": false
          },
          {
            "key": "foto_3",
            "required": false
          },
          {
            "key": "vorname",
            "required": false
          },
          {
            "key": "nachname",
            "required": false
          },
          {
            "key": "email",
            "required": false
          },
          {
            "key": "einwilligung_email",
            "required": false,
            "when": {
              "field": "email",
              "values": [],
              "op": "filled"
            }
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": null,
        "shownRef": null
      }
    ],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {},
    "choices": []
  },
  "meldungen-karte": {
    "slug": "meldungen-karte",
    "shape": "list",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "directory",
        "entity": "maengelmeldungen",
        "columns": [
          "vorgangsnummer",
          "kategorie",
          "ort",
          "ortsbeschreibung",
          "beschreibung",
          "meldedatum",
          "status"
        ],
        "title": "vorgangsnummer",
        "filterable": [
          "kategorie",
          "status"
        ],
        "searchable": [
          "vorgangsnummer",
          "ortsbeschreibung",
          "beschreibung"
        ],
        "geo": "ort"
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {}
  }
};
