import type { BauhofTeams, Maengelmeldungen } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  RecordSection, RecordField, RecordRelation, RecordAttachments,
} from '@/components/widgets/RecordView';
import { t, appLabel, fieldLabel } from '@/i18n';
import { SatelliteSection } from '@/components/SatelliteSection';
import { usePermissions } from '@/lib/permissions';
import { displayNameOf, displayPart } from '@/lib/journey/rules';

export interface BauhofTeamsDetailsProps {
  /** Der Record — enriched oder roh; alle Felder werden hier gerendert. */
  record: BauhofTeams;
  /** 1:N „Mängelmeldungen" (bauhof_team): VOLLE Liste — der Block filtert auf diesen Record. */
  maengelmeldungenList: Maengelmeldungen[];
  /** Zeilen-Klick → overlay.push auf das Maengelmeldungen-Detail (nie der Edit-Dialog). */
  onOpenMaengelmeldungen: (record: Maengelmeldungen) => void;
  /** Kontextuelles „+": öffnet den Maengelmeldungen-Dialog mit diesem Record vorgesetzt. */
  onAddMaengelmeldungen?: () => void;
}

export function BauhofTeamsDetails({
  record,
  maengelmeldungenList,
  onOpenMaengelmeldungen,
  onAddMaengelmeldungen,
}: BauhofTeamsDetailsProps) {
  // attachments are a write to this record — read-only without the platform right
  const perms = usePermissions();
  return (
    <>
      <RecordSection title={t('details')} cols={2}>
        <RecordField label={fieldLabel('bauhof_teams', 'teamname')} value={record.fields.teamname} format="text" />
        <RecordField label={fieldLabel('bauhof_teams', 'ansprechperson_vorname')} value={record.fields.ansprechperson_vorname} format="text" />
        <RecordField label={fieldLabel('bauhof_teams', 'ansprechperson_nachname')} value={record.fields.ansprechperson_nachname} format="text" />
        <RecordField label={fieldLabel('bauhof_teams', 'telefon')} value={record.fields.telefon} format="text" />
        <RecordField label={fieldLabel('bauhof_teams', 'email')} value={record.fields.email} format="email" />
      </RecordSection>

      <SatelliteSection
        title={appLabel('maengelmeldungen')}
        items={maengelmeldungenList.filter(r => extractRecordId(r.fields.bauhof_team) === record.record_id)}
        map={r => ({ name: displayNameOf('maengelmeldungen', r.fields as Record<string, unknown>) || appLabel('maengelmeldungen'), meta: displayPart(r.fields.meldedatum) })}
        onOpen={onOpenMaengelmeldungen}
        onAdd={onAddMaengelmeldungen}
        getKey={r => r.record_id}
      />

      <RecordAttachments appId={APP_IDS.BAUHOF_TEAMS} recordId={record.record_id} readOnly={!perms.canWrite('bauhof_teams')} />
    </>
  );
}
