// Auto-generated. Per-entity form-enhancements config for "Mängelmeldungen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["kategorie", "ortsbeschreibung", "status", "vorgangsnummer", "meldedatum", {"row": ["vorname", "nachname"]}, "email", "einwilligung_email", "bauhof_team", "erledigt_am", "beschreibung", "interne_notiz"],
  defaults: {
    'status': { kind: 'lookup', key: 'neu', label: 'Neu' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
