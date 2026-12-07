/**
 * Meldung bearbeiten — 4-Schritt-Wizard.
 * Steps: 1) Offene Meldung wählen → 2) Bauhof-Team zuordnen → 3) Status & interne Notiz → 4) Prüfen & bestätigen.
 * Reads: maengelmeldungen, bauhof_teams. Writes: maengelmeldungen (bauhof_team, status, interne_notiz — Update).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup } from '@/lib/journey';
import { useMeldungBearbeitenFlow } from '@/lib/journey/flows/MeldungBearbeiten';
import { tx } from '@/i18n';

export default function MeldungBearbeitenPage() {
  const [step, setStep] = useState(1);
  const flow = useMeldungBearbeitenFlow({
    steps: { maengelmeldungen: 1, bauhof_team: 2, status: 3, interne_notiz: 3 },
    items: {
      maengelmeldungen: r => ({
        id: r.id,
        title: `${fieldText(r, 'vorgangsnummer')} · ${fieldLookup(r, 'kategorie')?.label ?? ''}`.trim(),
        subtitle: fieldText(r, 'ortsbeschreibung') || fieldText(r, 'beschreibung'),
        status: fieldLookup(r, 'status') ?? undefined,
      }),
      bauhof_team: r => ({
        id: r.id,
        title: fieldText(r, 'teamname'),
        subtitle: `${fieldText(r, 'ansprechperson_nachname')} ${fieldText(r, 'telefon')}`.trim(),
      }),
    },
  });

  const form = flow.forms.maengelmeldungen;

  return (
    <IntentWizardShell
      title={tx('Meldung bearbeiten')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Neue Meldung prüfen, Team zuordnen und Status setzen.'),
        needs: [tx('Eine offene Meldung'), tx('Das zuständige Bauhof-Team')],
      }}
    >
      <WizardStep label={tx('Meldung')} description={tx('Welche Meldung möchtest du bearbeiten?')}>
        <EntitySelectStep
          {...flow.picks.maengelmeldungen.select}
          {...flow.pick('maengelmeldungen')}
          searchPlaceholder={tx('Vorgangsnummer oder Beschreibung …')}
        />
      </WizardStep>

      <WizardStep label={tx('Bauhof-Team')} description={tx('Welches Team ist zuständig?')} needs={['maengelmeldungen']}>
        <EntitySelectStep
          {...flow.picks.bauhof_team.select}
          {...flow.pick('bauhof_team')}
          searchPlaceholder={tx('Teamname …')}
        />
      </WizardStep>

      <WizardStep label={tx('Status & Notiz')} description={tx('Status setzen und eine interne Notiz festhalten.')} needs={['maengelmeldungen']}>
        <div className="space-y-4">
          <Bound form={form} name="status" />
          <Bound form={form} name="interne_notiz" rows={4} hint={tx('Nur intern sichtbar, nie öffentlich.')} />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            variants={flow.actions}
            whatHappensNext={tx('Die Meldung wird aktualisiert und erscheint mit dem neuen Status in der Übersicht.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          next={[
            { label: tx('Meldung abschließen'), href: '#/intents/meldung-abschliessen' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
