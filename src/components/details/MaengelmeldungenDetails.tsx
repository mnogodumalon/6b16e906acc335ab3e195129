import type { Maengelmeldungen, BauhofTeams } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { MediaThumbnail } from '@/components/widgets/MediaViewer';
import { MapRouteLinks } from '@/components/widgets/MapWidget';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf } from '@/lib/journey/rules';

export interface MaengelmeldungenDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: Maengelmeldungen;
  /** N:1-Ziel „BauhofTeams": volle Liste (Hook-Array) — der Block löst Name + Schlüsselfelder selbst auf. */
  bauhofTeamsList: BauhofTeams[];
  /** Klick auf die BauhofTeams-Relation → overlay.push auf dessen Detail. */
  onOpenBauhofTeams?: (record: BauhofTeams) => void;
}

export function MaengelmeldungenDetails({
  record,
  bauhofTeamsList,
  onOpenBauhofTeams,
}: MaengelmeldungenDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  const bauhof_teamTarget = bauhofTeamsList.find(r => r.record_id === extractRecordId(record.fields.bauhof_team));
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('maengelmeldungen', 'kategorie')} value={record.fields.kategorie} format="pill" />
        <RecordField label={fieldLabel('maengelmeldungen', 'ort')}>
          {record.fields.ort ? (
            <div className="space-y-1">
              <div>{record.fields.ort.info ?? `${record.fields.ort.lat}, ${record.fields.ort.long}`}</div>
              {/* Directions links — the map popup is hover-fleeting; the overlay
                  is the only mobile-reachable place for navigation. */}
              <MapRouteLinks lat={record.fields.ort.lat} long={record.fields.ort.long} />
            </div>
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('maengelmeldungen', 'ortsbeschreibung')} value={record.fields.ortsbeschreibung} format="text" />
        <RecordField label={fieldLabel('maengelmeldungen', 'beschreibung')} value={record.fields.beschreibung} format="longtext" className="md:col-span-2" />
        <RecordField label={fieldLabel('maengelmeldungen', 'foto_1')} className="md:col-span-2">
          {record.fields.foto_1 ? (
            <MediaThumbnail src={record.fields.foto_1 as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('maengelmeldungen', 'foto_2')} className="md:col-span-2">
          {record.fields.foto_2 ? (
            <MediaThumbnail src={record.fields.foto_2 as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('maengelmeldungen', 'foto_3')} className="md:col-span-2">
          {record.fields.foto_3 ? (
            <MediaThumbnail src={record.fields.foto_3 as string} fit="contain" className="max-h-64 w-full rounded-lg" />
          ) : '—'}
        </RecordField>
        <RecordField label={fieldLabel('maengelmeldungen', 'vorname')} value={record.fields.vorname} format="text" />
        <RecordField label={fieldLabel('maengelmeldungen', 'nachname')} value={record.fields.nachname} format="text" />
        <RecordField label={fieldLabel('maengelmeldungen', 'email')} value={record.fields.email} format="email" />
        <RecordField label={fieldLabel('maengelmeldungen', 'einwilligung_email')} value={record.fields.einwilligung_email} format="bool" />
        <RecordField label={fieldLabel('maengelmeldungen', 'vorgangsnummer')} value={record.fields.vorgangsnummer} format="text" />
        <RecordField label={fieldLabel('maengelmeldungen', 'meldedatum')} value={record.fields.meldedatum} format="datetime" />
        <RecordField label={fieldLabel('maengelmeldungen', 'status')} value={record.fields.status} format="pill" />
        <RecordField label={fieldLabel('maengelmeldungen', 'erledigt_am')} value={record.fields.erledigt_am} format="date" />
        <RecordField label={fieldLabel('maengelmeldungen', 'interne_notiz')} value={record.fields.interne_notiz} format="longtext" className="md:col-span-2" />
      </RecordSection>

      {/* N:1 — verknüpfte Records: IMMER klickbar, nie eine Text-Sackgasse. */}
      <RecordSection title={t('relations')} cols={1}>
        <RecordRelation
          label={fieldLabel('maengelmeldungen', 'bauhof_team')}
          name={bauhof_teamTarget ? (displayNameOf('bauhof_teams', bauhof_teamTarget.fields as Record<string, unknown>) || '—') : '—'}
          meta={[bauhof_teamTarget?.fields.telefon, bauhof_teamTarget?.fields.email].filter(Boolean).join(' · ') || undefined}
          onClick={bauhof_teamTarget && onOpenBauhofTeams ? () => onOpenBauhofTeams!(bauhof_teamTarget!) : undefined}
        />
      </RecordSection>

      <RecordAttachments appId={APP_IDS.MAENGELMELDUNGEN} recordId={record.record_id} readOnly={!perms.canWrite('maengelmeldungen')} />
    </>
  );
}
