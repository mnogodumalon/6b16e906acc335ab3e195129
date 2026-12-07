// Generated from the plan — the page „meldung-abgeben“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedEntry } from '@/components/public/DesignedEntry';
import { PAGE_BLOCKS } from '@/config/designs';
import { useMeldungAbgebenPage } from '@/lib/journey/pages/MeldungAbgeben';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { entry: DesignedEntry } as unknown as BlockDrawers;

export default function MeldungAbgeben() {
  return <DesignedPage slug="meldung-abgeben" blocks={PAGE_BLOCKS['meldung-abgeben']} page={useMeldungAbgebenPage()} draw={DRAW} />;
}
