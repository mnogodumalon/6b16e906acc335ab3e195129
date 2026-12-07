import type { EnrichedMaengelmeldungen } from '@/types/enriched';
import type { BauhofTeams, Maengelmeldungen } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { displayPart } from '@/lib/journey/rules';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => displayPart(r.fields[f])).filter(Boolean).join(' ').trim();
}

interface MaengelmeldungenMaps {
  bauhofTeamsMap: Map<string, BauhofTeams>;
}

export function enrichMaengelmeldungen(
  maengelmeldungen: Maengelmeldungen[],
  maps: MaengelmeldungenMaps
): EnrichedMaengelmeldungen[] {
  return maengelmeldungen.map(r => ({
    ...r,
    bauhof_teamName: resolveDisplay(r.fields.bauhof_team, maps.bauhofTeamsMap, 'teamname'),
  }));
}
