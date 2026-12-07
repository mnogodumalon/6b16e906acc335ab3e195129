import { useMemo, useState } from 'react';
import { format, parseISO, differenceInCalendarDays } from 'date-fns';
import { IconAlertTriangle, IconPlus, IconUsers } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor } from '@/config/plan';
import type { EnrichedMaengelmeldungen } from '@/types/enriched';
import { LOOKUP_OPTIONS } from '@/types/app';
import { lookupKey } from '@/lib/formatters';
import { useClock, gruss, namen, undoToast } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { Button } from '@/components/ui/button';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { KanbanWidget, type KanbanCard, type KanbanColumn, type KanbanTone } from '@/components/widgets/KanbanWidget';
import { ChartWidget, type ChartRow } from '@/components/widgets/ChartWidget';

const NEXT_STATUS: Record<string, string> = {
  neu: 'in_pruefung',
  in_pruefung: 'beauftragt',
  beauftragt: 'erledigt',
};
const OPEN = ['neu', 'in_pruefung', 'beauftragt'];

function toneFor(r: EnrichedMaengelmeldungen): KanbanTone {
  const s = lookupKey(r.fields.status) ?? 'neu';
  if (lookupKey(r.fields.kategorie) === 'gefahr_leib_leben' && OPEN.includes(s)) return 'warning';
  if (s === 'erledigt') return 'success';
  if (s === 'neu') return 'primary';
  return 'default';
}

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const clock = useClock();
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type !== 'maengelmeldungen') return undefined;
      const r = top.record as EnrichedMaengelmeldungen;
      const next = NEXT_STATUS[lookupKey(r.fields.status) ?? 'neu'];
      const go = next ? flowActionFor('maengelmeldungen', 'status', r.record_id, next) : null;
      return go ? { label: next === 'erledigt' ? tx('Abschließen') : tx('Weiter im Ablauf'), onClick: go } : undefined;
    },
  });
  const meldungen = crud.enriched.maengelmeldungen as EnrichedMaengelmeldungen[];
  const [filter, setFilter] = useState<'all' | 'noTeam' | 'today'>('all');

  const todayKey = format(clock, 'yyyy-MM-dd');
  const statusOf = (r: EnrichedMaengelmeldungen) => lookupKey(r.fields.status) ?? 'neu';
  const dayOf = (r: EnrichedMaengelmeldungen) => (r.fields.meldedatum ?? r.created_at ?? '').slice(0, 10);
  const isOpen = (r: EnrichedMaengelmeldungen) => OPEN.includes(statusOf(r));
  const isDanger = (r: EnrichedMaengelmeldungen) => lookupKey(r.fields.kategorie) === 'gefahr_leib_leben';

  const danger = useMemo(() => meldungen.filter(r => isDanger(r) && isOpen(r)), [meldungen]);
  const noTeam = useMemo(() => meldungen.filter(r => isOpen(r) && !r.fields.bauhof_team), [meldungen]);
  const today = useMemo(() => meldungen.filter(r => dayOf(r) === todayKey), [meldungen, todayKey]);
  const waiting = useMemo(
    () => meldungen
      .filter(r => statusOf(r) === 'neu' || statusOf(r) === 'in_pruefung')
      .sort((a, b) => dayOf(a).localeCompare(dayOf(b))),
    [meldungen],
  );

  const columns = useMemo<KanbanColumn[]>(
    () => (LOOKUP_OPTIONS['maengelmeldungen']?.['status'] ?? []).map(o => ({ key: o.key, label: o.label })),
    [],
  );

  const cards = useMemo<KanbanCard[]>(() => {
    const base = filter === 'noTeam' ? noTeam : filter === 'today' ? today : meldungen;
    return [...base]
      .sort((a, b) => Number(isDanger(b)) - Number(isDanger(a)) || dayOf(a).localeCompare(dayOf(b)))
      .map(r => ({
        id: `meldung:${r.record_id}`,
        column: statusOf(r),
        title: r.fields.kategorie?.label ?? tx('Meldung'),
        subtitle: [r.fields.vorgangsnummer, r.bauhof_teamName || tx('ohne Team')].filter(Boolean).join(' · '),
        tone: toneFor(r),
      }));
  }, [meldungen, noTeam, today, filter]);

  const chartRows = useMemo<ChartRow<EnrichedMaengelmeldungen>[]>(
    () => meldungen.map(r => ({ id: `meldung:${r.record_id}`, data: r })),
    [meldungen],
  );

  const find = (id: string) => meldungen.find(r => r.record_id === id);
  const advance = (r: EnrichedMaengelmeldungen) => {
    const next = NEXT_STATUS[statusOf(r)];
    return next ? flowActionFor('maengelmeldungen', 'status', r.record_id, next) : null;
  };
  const nextLabel = (r: EnrichedMaengelmeldungen) => {
    const n = NEXT_STATUS[statusOf(r)];
    return n === 'in_pruefung' ? tx('Prüfen') : n === 'beauftragt' ? tx('Beauftragen') : tx('Abschließen');
  };

  const onCardMove = (cardId: string, col: string) => {
    const id = cardId.split(':')[1];
    const go = id ? flowActionFor('maengelmeldungen', 'status', id, col) : null;
    if (go) { go(); undoToast(tx('Ablauf geöffnet — bitte dort bestätigen')); return tx('Im Ablauf bestätigen'); }
    return tx('Dieser Statuswechsel ist nicht möglich.');
  };

  const ctxNames = namen(
    (danger.length > 0 ? danger : waiting).map(r => r.fields.kategorie?.label ?? ''),
    3,
  );
  const context = meldungen.length === 0
    ? tx('Noch keine Meldungen — sobald jemand einen Schaden meldet, erscheint er hier.')
    : waiting.length > 0
      ? tx`Zu bearbeiten: ${ctxNames}.`
      : tx('Alles bearbeitet — keine Meldung wartet auf Prüfung.');

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{context}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <a href="#/intents/meldung-abgeben"><IconPlus size={16} className="shrink-0" />{tx('Schaden melden')}</a>
          </Button>
          {crud.bauhofTeams.canWrite && (
            <Button variant="outline" onClick={() => crud.bauhofTeams.openCreate({})}>
              <IconUsers size={16} className="shrink-0" />{tx('Team anlegen')}
            </Button>
          )}
        </div>
      </div>

      <DashboardGrid
        variant="wide"
        hero={danger.length > 0 && (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={(() => {
              const go = advance(danger[0]);
              return go
                ? { label: nextLabel(danger[0]), onClick: go }
                : { label: tx('Öffnen'), onClick: () => crud.maengelmeldungen.openDetail(danger[0]) };
            })()}
          >
            {danger.length === 1
              ? tx`Gefahr für Leib und Leben: ${danger[0].fields.ortsbeschreibung || danger[0].fields.beschreibung || danger[0].fields.vorgangsnummer || ''} — bitte sofort prüfen.`
              : tx`${danger.length} Meldungen mit Gefahr für Leib und Leben warten — bitte sofort prüfen.`}
          </HeroBanner>
        )}
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Ohne Bauhof-Team')}
              value={noTeam.length}
              tone={noTeam.length > 0 ? 'warning' : 'default'}
              onClick={() => setFilter(f => (f === 'noTeam' ? 'all' : 'noTeam'))}
              active={filter === 'noTeam'}
            />
            <StatStripItem
              title={tx('Heute gemeldet')}
              value={today.length}
              onClick={() => setFilter(f => (f === 'today' ? 'all' : 'today'))}
              active={filter === 'today'}
            />
          </StatStrip>
        }
        primary={
          <KanbanWidget
            cards={cards}
            columns={columns}
            defaultCollapsed={['erledigt', 'abgelehnt']}
            onCardClick={card => { const r = find(card.id.split(':')[1] ?? ''); if (r) crud.maengelmeldungen.openDetail(r); }}
            onCardMove={onCardMove}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Wartet am längsten')}
              items={waiting.map(r => {
                const go = advance(r);
                const days = r.fields.meldedatum ? differenceInCalendarDays(clock, parseISO(dayOf(r))) : 0;
                return {
                  id: r.record_id,
                  title: r.fields.kategorie?.label ?? tx('Meldung'),
                  secondLine: (
                    <>
                      <span className="font-medium">{r.fields.status?.label}</span>
                      <span className="text-muted-foreground"> · {r.bauhof_teamName || tx('ohne Team')}{days > 0 ? tx` · seit ${days} Tagen` : ''}</span>
                    </>
                  ),
                  action: go ? { label: nextLabel(r), onClick: go } : undefined,
                };
              })}
              max={5}
              onItemClick={id => { const r = find(id); if (r) crud.maengelmeldungen.openDetail(r); }}
              empty={{ text: tx('Nichts wartet — alle Meldungen sind in Arbeit oder erledigt.') }}
            />
            <ChartWidget<EnrichedMaengelmeldungen>
              title={tx('Meldungen je Kategorie')}
              rows={chartRows}
              dimension={{ kind: 'category', accessor: r => r.data.fields.kategorie, label: tx('Kategorie') }}
              tone={seg => (seg.key === 'gefahr_leib_leben' ? 'warning' : 'default')}
            />
            <WorkList
              title={appLabel('maengelmeldungen') + ' · ' + tx('ohne Team')}
              items={noTeam.map(r => {
                const go = flowActionFor('maengelmeldungen', 'bauhof_team', r.record_id);
                return {
                  id: r.record_id,
                  title: r.fields.kategorie?.label ?? tx('Meldung'),
                  secondLine: <span className="text-muted-foreground">{r.fields.ortsbeschreibung || r.fields.vorgangsnummer || ''}</span>,
                  action: go ? { label: tx('Team zuordnen'), onClick: go } : undefined,
                };
              })}
              max={5}
              onItemClick={id => { const r = find(id); if (r) crud.maengelmeldungen.openDetail(r); }}
              empty={{ text: tx('Jede offene Meldung hat ein Team.') }}
            />
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
