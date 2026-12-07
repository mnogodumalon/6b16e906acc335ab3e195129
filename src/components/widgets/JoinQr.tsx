/**
 * widgets/JoinQr.tsx — the plan's public pages as BOUND QR codes and links.
 *
 * @since 2026-11-26 (a QR view asked for its page by an entity the page has no link to and
 *        read „noch nicht veröffentlicht“ over a published page)
 *
 * GENERATED FROM THE PLAN — one component and one hook per public page, already tied to
 * its page. Place it; never name an entity or a slug, never call PublicPageQr or
 * usePublicPageLink yourself for a page listed here:
 *   <MeldungAbgebenQr size="34vh" />   → #/public/meldung-abgeben (one link for everybody)
 *   <MeldungenKarteQr size="34vh" />   → #/public/meldungen-karte (one link for everybody)
 * Every component takes the QR's own props (size, showLink, linkClassName …).
 */
import { PublicPageQr, usePublicPageLink, type PublicPageQrProps } from '@/components/widgets/PublicPageQr';

type QrProps = Omit<PublicPageQrProps, 'entity' | 'recordId' | 'page'>;
type ForRecord = QrProps & { recordId: string | null | undefined };

/** „meldung-abgeben“ — one link for everybody — Bürgerinnen und Bürger melden ohne Anmeldung einen Schaden: Ort auf der Karte antippen (das Handy darf den Standort vorschlagen), Kategorie, kurze Beschreibung  */
export function MeldungAbgebenQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="meldung-abgeben" {...qr} />;
}
export function useMeldungAbgebenLink() {
  return usePublicPageLink('', null, 'meldung-abgeben');
}

/** „meldungen-karte“ — one link for everybody — Öffentliche Karte und Liste aller Meldungen mit Kategorie, Beschreibung, Foto, Datum, Status und Vorgangsnummer, damit niemand dasselbe Schaden mehrfach meldet  */
export function MeldungenKarteQr(qr: QrProps) {
  return <PublicPageQr entity="" recordId={null} page="meldungen-karte" {...qr} />;
}
export function useMeldungenKarteLink() {
  return usePublicPageLink('', null, 'meldungen-karte');
}
