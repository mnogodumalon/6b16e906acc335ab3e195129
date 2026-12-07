// Generated from the plan — the page „meldungen-karte“: its workings are the hook, its look the block list.
import { DesignedPage, type BlockDrawers } from '@/components/public/DesignedPage';
import { DesignedList } from '@/components/public/DesignedList';
import { PAGE_BLOCKS } from '@/config/designs';
import { useMeldungenKartePage } from '@/lib/journey/pages/MeldungenKarte';

// the drawers of the block types this page has — nothing else is loaded with it
const DRAW = { list: DesignedList } as unknown as BlockDrawers;

export default function MeldungenKarte() {
  return <DesignedPage slug="meldungen-karte" blocks={PAGE_BLOCKS['meldungen-karte']} page={useMeldungenKartePage()} draw={DRAW} />;
}
