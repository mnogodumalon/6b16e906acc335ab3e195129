/**
 * EntityCrud — pre-generated CRUD + overlay plumbing for the dashboard.
 * Compose it; NEVER re-roll dialog state, submit handlers, an overlay stack
 * or a RecordOverlayHost in the page — this file owns all of it.
 *
 * API at a glance:
 *   const data = useDashboardData();
 *   const crud = useEntityCrud(data, {
 *     // optional — the ONE semantic slot on the overlay: the record's next
 *     // workflow step. Return undefined for types without one.
 *     footer: (top) => top.type === 'bauhofTeams'
 *       ? { label: …, onClick: () => … }
 *       : undefined,
 *   });
 *
 *   `top.type` is the SAME camelCase key as `crud.<entity>` — one spelling
 *   per entity, everywhere in this API.
 *   …
 *   crud.bauhofTeams.openCreate({ …defaults })   // create dialog, prefilled — defaults are
 *                                       // shape-tolerant: bare lookup keys / record ids are fine
 *   crud.bauhofTeams.openEdit(record)            // edit dialog (recordId + defaults wired)
 *   crud.bauhofTeams.openDetail(record)          // record overlay — pass the RAW record,
 *                                       // enrichment is resolved inside
 *   crud.overlay                         // RecordOverlayStack<OverlayItem> for drills:
 *                                       // push / pop / replace / close
 *   crud.enriched.bauhofTeams              // the display-ready array for EVERY entity —
 *                                       // Enriched* where relations exist, the raw array
 *                                       // otherwise. Reuse these; never call enrich*()
 *                                       // in the page, and never guess which entity has
 *                                       // one: they all do.
 *   {crud.surfaces}                      // render ONCE at the end of the page JSX:
 *                                       // all entity dialogs + the overlay host
 *
 * Built in (do NOT re-implement): optimistic update + Rückgängig counter-write
 * on edit, fetchAll-on-error, edit-from-overlay, and per-entity overlay bodies
 * (RecordHeader + <{Entity}Details> with every relation reachable and the
 * contextual "+" prefilled; list-field back-references additionally get a
 * "choose existing" picker that links an EXISTING record — built in, do not
 * re-roll). Drag writes (onEventDrop/onCardMove) stay YOURS:
 * optimistic setter first, PATCH in background, undoToast with counter-write.
 *
 * Overlay content per entity (the host renders these — you never compose
 * Details blocks yourself):
 *   bauhof_teams: teamname, ansprechperson_vorname, ansprechperson_nachname, telefon, email  ·  ← maengelmeldungen (list + contextual +)
 *   maengelmeldungen: kategorie, ort, ortsbeschreibung, beschreibung, foto_1, foto_2, foto_3, vorname, …  ·  → bauhof_teams
 */
import { useState, useMemo, type ReactNode } from 'react';
import type { BauhofTeams, Maengelmeldungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { enrichMaengelmeldungen } from '@/lib/enrich';
import type { EnrichedMaengelmeldungen } from '@/types/enriched';
import { useDashboardData } from '@/hooks/useDashboardData';
import {
  useRecordOverlayStack, RecordOverlayHost, RecordHeader,
  type RecordOverlayStack,
} from '@/components/widgets/RecordView';
import { BauhofTeamsDialog, type BauhofTeamsDialogDefaults } from '@/components/dialogs/BauhofTeamsDialog';
import { BauhofTeamsDetails } from '@/components/details/BauhofTeamsDetails';
import { MaengelmeldungenDialog, type MaengelmeldungenDialogDefaults } from '@/components/dialogs/MaengelmeldungenDialog';
import { MaengelmeldungenDetails } from '@/components/details/MaengelmeldungenDetails';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { t, appLabel } from '@/i18n';
import { undoToast } from '@/lib/polish';
import { usePermissions } from '@/lib/permissions';
import { toast } from 'sonner';
import { syncDoorsAfterWrite } from '@/lib/publicDoors';
import { displayNameOf, displayPart } from '@/lib/journey/rules';
import { formatDate } from '@/lib/formatters';

// The overlay union — one branch per entity, `record` typed the way the data
// flows: Enriched* where enrichment exists, the raw record type otherwise.
// The host resolves enrichment itself; pages pass raw records everywhere.
export type OverlayItem =
  | { type: 'bauhofTeams'; record: BauhofTeams }
  | { type: 'maengelmeldungen'; record: EnrichedMaengelmeldungen };

/** The useDashboardData() return — pass it in, never re-fetch inside. */
export type EntityCrudData = ReturnType<typeof useDashboardData>;

export interface EntityCrudOptions {
  /** Per-type overlay footer — the record's next workflow step. */
  /** The action may return a sentence — the reason the step was NOT taken; the overlay shows it under the button. */
  footer?: (top: OverlayItem) => ReactNode | { label: ReactNode; onClick: () => void | string | Promise<void | string> } | undefined;
  placement?: 'side' | 'center';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export interface EntityCrudApi<TRecord, TDefaults> {
  /** Open the create dialog, optionally prefilled (shape-tolerant defaults). */
  openCreate: (defaults?: TDefaults) => void;
  /** Open the edit dialog for a record (recordId + defaults are wired). */
  openEdit: (record: TRecord) => void;
  /** Open the record overlay (raw record is fine — enrichment resolved inside). */
  openDetail: (record: TRecord) => void;
  /** May the signed-in user create/change records of this list? (the
   *  platform's rights — show a „+ Neu“ only when true; openCreate/openEdit
   *  refuse with a notice otherwise). */
  canWrite: boolean;
}

export interface EntityCrud {
  /** The overlay stack for drills: push / pop / replace / close. */
  overlay: RecordOverlayStack<OverlayItem>;
  /** Render ONCE at the end of the page JSX — all dialogs + the overlay host. */
  surfaces: ReactNode;
  bauhofTeams: EntityCrudApi<BauhofTeams, BauhofTeamsDialogDefaults>;
  maengelmeldungen: EntityCrudApi<Maengelmeldungen, MaengelmeldungenDialogDefaults>;
  /** The display-ready array per entity: Enriched* where an enrich function
   *  exists, the raw array otherwise. One key per entity so no page has to
   *  know which is which. Reuse these; never re-enrich in the page. */
  enriched: { bauhofTeams: BauhofTeams[]; maengelmeldungen: EnrichedMaengelmeldungen[] };
}

export function useEntityCrud(data: EntityCrudData, options?: EntityCrudOptions): EntityCrud {
  const overlay = useRecordOverlayStack<OverlayItem>();
  // the platform's rights of the signed-in user (lib/permissions.ts) — unknown = allowed
  const perms = usePermissions();
  const refuse = () => { toast.error(t('perm_denied_title'), { description: t('perm_denied_desc') }); };
  const [bauhofTeamsDialog, setBauhofTeamsDialog] = useState<{ defaults?: BauhofTeamsDialogDefaults; editing?: BauhofTeams } | null>(null);
  const [maengelmeldungenDialog, setMaengelmeldungenDialog] = useState<{ defaults?: MaengelmeldungenDialogDefaults; editing?: Maengelmeldungen } | null>(null);
  const enrichedMaengelmeldungen = useMemo(() => enrichMaengelmeldungen(data.maengelmeldungen, { bauhofTeamsMap: data.bauhofTeamsMap }), [data.maengelmeldungen, data.bauhofTeamsMap]);

  function detailBauhofTeams(record: BauhofTeams, push = false) {
    const item: OverlayItem = { type: 'bauhofTeams', record };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitBauhofTeams(fields: BauhofTeams['fields']) {
    const editing = bauhofTeamsDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setBauhofTeams(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateBauhofTeam(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('bauhof_teams')} — ${t('crud_updated')}`, async () => {
        data.setBauhofTeams(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateBauhofTeam(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('bauhof_teams', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createBauhofTeam(fields);
      undoToast(`${appLabel('bauhof_teams')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('bauhof_teams', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  function detailMaengelmeldungen(record: Maengelmeldungen, push = false) {
    const rec = enrichedMaengelmeldungen.find(r => r.record_id === record.record_id);
    if (!rec) return;
    const item: OverlayItem = { type: 'maengelmeldungen', record: rec };
    if (push) overlay.push(item); else overlay.replace(item);
  }

  async function submitMaengelmeldungen(fields: Maengelmeldungen['fields']) {
    const editing = maengelmeldungenDialog?.editing;
    if (editing) {
      const prev = editing;
      data.setMaengelmeldungen(list => list.map(r => (r.record_id === editing.record_id ? { ...r, fields } : r)));
      try {
        await LivingAppsService.updateMaengelmeldungenEntry(editing.record_id, fields);
      } catch (err) {
        data.fetchAll();
        throw err;
      }
      undoToast(`${appLabel('maengelmeldungen')} — ${t('crud_updated')}`, async () => {
        data.setMaengelmeldungen(list => list.map(r => (r.record_id === prev.record_id ? prev : r)));
        try { await LivingAppsService.updateMaengelmeldungenEntry(prev.record_id, prev.fields); } catch { data.fetchAll(); }
      });
      void syncDoorsAfterWrite('maengelmeldungen', editing.record_id, fields as Record<string, unknown>);
    } else {
      const made = await LivingAppsService.createMaengelmeldungenEntry(fields);
      undoToast(`${appLabel('maengelmeldungen')} — ${t('crud_created')}`);
      // EF-51: a new parent record gets its pair of doors right away (the record's own link)
      const madeId = (made as { id?: string; record_id?: string } | undefined)?.id ?? (made as { record_id?: string } | undefined)?.record_id;
      if (madeId) void syncDoorsAfterWrite('maengelmeldungen', madeId, fields as Record<string, unknown>).then(r => { if (!r.ok) toast.error(r.message ? `${t('door_failed')}: ${r.message}` : t('door_failed_later')); });
      data.fetchAll();
    }
  }

  const surfaces = (
    <>
      <BauhofTeamsDialog
        open={bauhofTeamsDialog !== null}
        onClose={() => setBauhofTeamsDialog(null)}
        onSubmit={submitBauhofTeams}
        defaultValues={bauhofTeamsDialog?.defaults}
        recordId={bauhofTeamsDialog?.editing?.record_id}
        enablePhotoScan={AI_PHOTO_SCAN['BauhofTeams']}
        enablePhotoLocation={AI_PHOTO_LOCATION['BauhofTeams']}
      />
      <MaengelmeldungenDialog
        open={maengelmeldungenDialog !== null}
        onClose={() => setMaengelmeldungenDialog(null)}
        onSubmit={submitMaengelmeldungen}
        defaultValues={maengelmeldungenDialog?.defaults}
        recordId={maengelmeldungenDialog?.editing?.record_id}
        bauhofTeamsList={data.bauhofTeams}
        enablePhotoScan={AI_PHOTO_SCAN['Maengelmeldungen']}
        enablePhotoLocation={AI_PHOTO_LOCATION['Maengelmeldungen']}
      />
      <RecordOverlayHost
        overlay={overlay}
        placement={options?.placement}
        size={options?.size}
        footer={options?.footer}
        render={(top) => {
          if (top.type === 'bauhofTeams') {
            return (
              <>
                <RecordHeader title={displayNameOf('bauhof_teams', top.record.fields as Record<string, unknown>) || appLabel('bauhof_teams')} subtitle={undefined} />
                <BauhofTeamsDetails
                  record={top.record}
                  maengelmeldungenList={data.maengelmeldungen}
                  onOpenMaengelmeldungen={(r) => detailMaengelmeldungen(r, true)}
                  onAddMaengelmeldungen={perms.canWrite('maengelmeldungen') ? () => setMaengelmeldungenDialog({ defaults: { bauhof_team: createRecordUrl(APP_IDS.BAUHOF_TEAMS, top.record.record_id) } }) : undefined}
                />
              </>
            );
          }
          if (top.type === 'maengelmeldungen') {
            return (
              <>
                <RecordHeader title={displayNameOf('maengelmeldungen', top.record.fields as Record<string, unknown>) || appLabel('maengelmeldungen')} subtitle={top.record.fields.meldedatum ? formatDate(top.record.fields.meldedatum) : undefined} />
                <MaengelmeldungenDetails
                  record={top.record}
                  bauhofTeamsList={data.bauhofTeams}
                  onOpenBauhofTeams={(r) => detailBauhofTeams(r, true)}
                />
              </>
            );
          }
          return null;
        }}
        canEdit={(top) => {
          if (top.type === 'bauhofTeams') return perms.canWrite('bauhof_teams');
          if (top.type === 'maengelmeldungen') return perms.canWrite('maengelmeldungen');
          return true;
        }}
        onEdit={(top) => {
          overlay.close();
          if (top.type === 'bauhofTeams') setBauhofTeamsDialog({ editing: top.record, defaults: top.record.fields });
          if (top.type === 'maengelmeldungen') setMaengelmeldungenDialog({ editing: top.record, defaults: top.record.fields });
        }}
      />
    </>
  );

  return {
    overlay,
    surfaces,
    bauhofTeams: {
      openCreate: (defaults?: BauhofTeamsDialogDefaults) => (perms.canWrite('bauhof_teams') ? setBauhofTeamsDialog({ defaults }) : refuse()),
      openEdit: (record: BauhofTeams) => (perms.canWrite('bauhof_teams') ? setBauhofTeamsDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: BauhofTeams) => detailBauhofTeams(record, false),
      canWrite: perms.canWrite('bauhof_teams'),
    },
    maengelmeldungen: {
      openCreate: (defaults?: MaengelmeldungenDialogDefaults) => (perms.canWrite('maengelmeldungen') ? setMaengelmeldungenDialog({ defaults }) : refuse()),
      openEdit: (record: Maengelmeldungen) => (perms.canWrite('maengelmeldungen') ? setMaengelmeldungenDialog({ editing: record, defaults: record.fields }) : refuse()),
      openDetail: (record: Maengelmeldungen) => detailMaengelmeldungen(record, false),
      canWrite: perms.canWrite('maengelmeldungen'),
    },
    enriched: { bauhofTeams: data.bauhofTeams, maengelmeldungen: enrichedMaengelmeldungen },
  };
}
