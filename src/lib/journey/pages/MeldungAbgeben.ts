/**
 * useMeldungAbgebenPage — the workings of the public page „meldung-abgeben“, generated from the plan.
 *
 * Bürgerinnen und Bürger melden ohne Anmeldung einen Schaden: Ort auf der Karte antippen (das Handy darf den Standort vorschlagen), Kategorie, kurze Beschreibung und optional bis zu drei Fotos. Name und E-Mail sind freiwillig; die Einwilligungs-Checkbox erscheint nur, wenn eine E-Mail eingetragen ist. Wählt jemand die Kategorie „Gefahr für Leib und Leben“, steht ganz oben deutlich der Hinweis, sofort die 112 anzurufen; die Meldung lässt sich trotzdem absenden. Der Status „Neu“ wird fest gesetzt. Vorgangsnummer und Meldedatum vergibt ein Werkzeug nach dem Absenden, die Seite zeigt danach die Vorgangsnummer an.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port,
 * reads no link and sends nothing itself.
 *
 *   const page = useMeldungAbgebenPage();
 *   switch (page.state) { case 'open': …; case 'sent': …; case 'empty': …; … }
 *
 * States: loading · unavailable (not published, or it could not be read — `retry`) ·
 * missing-link (opened without its record, or the record is gone) · empty (nothing to answer
 * right now) · open (the visitor makes the entry) · sent (just sent — `entry.another()`).
 */
import type { JourneyRecord } from '@/lib/journey';
import { usePublicEntry, type PublicEntryView } from '@/lib/journey/usePublicEntry';
import type { EntityKey } from '@/lib/journey/rules';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { frameHeading, frameState, usePageFacts, usePageFrame } from '@/lib/journey/pageFrame';
import { ENTRIES } from '@/config/entries';

export const MeldungAbgebenSlug = 'meldung-abgeben';

export type MeldungAbgebenState = 'loading' | 'unavailable' | 'missing-link' | 'empty' | 'open' | 'sent';
export type MeldungAbgebenFactKey = never;

export interface MeldungAbgebenFact {
  key: MeldungAbgebenFactKey;
  /** the field's label in the structure */
  label: string;
  /** the value as text (dates and choices formatted); never empty — an empty field is no fact */
  text: string;
}

export interface MeldungAbgebenPage {
  state: MeldungAbgebenState;
  /** the link record's name, else the page's own title */
  heading: string;
  /** the page's sentence under the heading (the owner's words, Seitenverwaltung) */
  lead: string;
  /** what the page says about its link record, in the plan's order; only filled fields */
  facts: MeldungAbgebenFact[];
  fact(key: MeldungAbgebenFactKey): string;
  /** the link record, once read */
  record: JourneyRecord | null;
  /** the entry: the shown record, the visitor's input and send, what was sent, the entries so far */
  entry: PublicEntryView;
  retry(): void;
  base: PublicPageBase;
}

const FACTS: Array<{ key: MeldungAbgebenFactKey; label: string }> = [];
const HEAD: EntityKey | null = null;
/** the design's steps: the visitor fields each step asks — [] = one card (checked against the page before the code) */
const STEPS: string[][] = [["kategorie", "beschreibung"], ["ort", "ortsbeschreibung"], ["foto_1", "foto_2", "foto_3"], ["vorname", "nachname", "email", "einwilligung_email"]];
/** the design's last step „Alles richtig?“ before the send */
const REVIEW = false;

export function useMeldungAbgebenPage(): MeldungAbgebenPage {
  // the frame (base, door, link record, facts), then the page's one section with its send
  const frame = usePageFrame(MeldungAbgebenSlug, HEAD);
  const { base, record } = frame;
  const entry = usePublicEntry({ port: base.port, spec: ENTRIES[MeldungAbgebenSlug], linkedId: base.linkedId, draftKey: MeldungAbgebenSlug, steps: STEPS, review: REVIEW });
  const { facts, fact } = usePageFacts(record, FACTS);
  const state: MeldungAbgebenState = frameState(base, frame.head)
    ?? (entry.status === 'loading' ? 'loading'
      : entry.status === 'error' ? 'unavailable'
        : entry.status === 'done' ? 'sent'
          : entry.status === 'empty' ? 'empty' : 'open');
  return {
    state,
    heading: frameHeading(base, record, null),
    lead: base.description,
    facts,
    fact,
    record,
    entry,
    retry: () => { frame.reloadHead(); entry.reload(); },
    base,
  };
}
