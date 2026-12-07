/**
 * Meldung abschließen — 3-Schritt-Wizard.
 * Steps: 1) Beauftragte Meldung wählen → 2) Status & interne Notiz → 3) Prüfen & abschließen (erledigt / abgelehnt).
 * Reads: maengelmeldungen. Writes: maengelmeldungen (status, erledigt_am = heute, interne_notiz).
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep, StatusBadge.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, todayIso } from '@/lib/journey';
import { useMeldungAbschliessenFlow } from '@/lib/journey/flows/MeldungAbschliessen';
import { tx } from '@/i18n';

export default function MeldungAbschliessenPage() {
  const [step, setStep] = useState(1);
  const flow = useMeldungAbschliessenFlow({
    steps: { maengelmeldungen: 1, status: 2, interne_notiz: 2 },
    items: {
      maengelmeldungen: r => ({
        id: r.id,
        title: fieldText(r, 'vorgangsnummer') || tx('Meldung ohne Vorgangsnummer'),
        subtitle: [fieldLookup(r, 'kategorie')?.label, fieldText(r, 'beschreibung').slice(0, 80)]
          .filter(Boolean)
          .join(' — '),
        status: fieldLookup(r, 'status')?.label,
      }),
    },
  });

  return (
    <IntentWizardShell
      title={tx('Meldung abschließen')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Schließe eine beauftragte Meldung als erledigt oder abgelehnt ab.'),
        needs: [tx('Die Meldung, die abgeschlossen werden soll'), tx('Optional eine interne Notiz')],
      }}
    >
      <WizardStep label={tx('Meldung')} description={tx('Welche beauftragte Meldung möchtest du abschließen?')}>
        <EntitySelectStep
          {...flow.picks.maengelmeldungen.select}
          {...flow.pick('maengelmeldungen')}
          searchPlaceholder={tx('Vorgangsnummer oder Beschreibung …')}
          emptyText={tx('Es gibt keine beauftragte oder in Prüfung befindliche Meldung.')}
        />
      </WizardStep>

      <WizardStep
        label={tx('Abschluss')}
        description={tx('Setze den Status und ergänze bei Bedarf eine interne Notiz.')}
        needs={['maengelmeldungen']}
      >
        <div className="space-y-4">
          <Bound form={flow.forms.maengelmeldungen} name="status" />
          <Bound form={flow.forms.maengelmeldungen} name="interne_notiz" rows={4} hint={tx('Wird nie öffentlich angezeigt.')} />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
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
            items={[{ key: 'erledigt_am_heute', label: tx('Erledigt am'), value: todayIso().split('-').reverse().join('.') }]}
            whatHappensNext={tx('Die Meldung wird abgeschlossen und das heutige Datum als Erledigungsdatum gespeichert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Weitere Meldung abschließen'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Meldung bearbeiten'), href: '#/intents/meldung-bearbeiten' },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
