/**
 * Schaden melden — 6-Schritt-Wizard für Bürgerinnen und Bürger.
 * Steps: 1) Kategorie (112-Hinweis bei Gefahr für Leib und Leben) → 2) Ort auf der Karte → 3) Beschreibung
 *        → 4) Fotos (optional) → 5) Kontakt (optional, E-Mail nur mit Einwilligung) → 6) Prüfen & absenden.
 * Reads: —. Writes: maengelmeldungen (status = neu, Vorgangsnummer vergibt das System).
 * Composes: IntentWizardShell, WizardStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IconAlertTriangle } from '@tabler/icons-react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { useMeldungAbgebenFlow } from '@/lib/journey/flows/MeldungAbgeben';
import { tx } from '@/i18n';

function EmergencyNotice() {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border-2 border-red-600 bg-red-100 p-4 text-red-800">
      <IconAlertTriangle size={28} className="mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-lg font-bold">{tx('Bitte sofort die 112 anrufen!')}</p>
        <p className="text-sm">
          {tx('Bei Gefahr für Leib und Leben zählt jede Minute. Du kannst die Meldung trotzdem abschicken.')}
        </p>
      </div>
    </div>
  );
}

export default function MeldungAbgebenPage() {
  const [step, setStep] = useState(1);
  const flow = useMeldungAbgebenFlow({
    steps: {
      kategorie: 1,
      ort: 2,
      ortsbeschreibung: 2,
      beschreibung: 3,
      foto_1: 4,
      foto_2: 4,
      foto_3: 4,
      vorname: 5,
      nachname: 5,
      email: 5,
      einwilligung_email: 5,
    },
  });
  const form = flow.forms.maengelmeldungen;
  const isDanger = form.get('kategorie') === 'gefahr_leib_leben';

  const validateContact = (): boolean | string => {
    const ok = flow.validateStep(5);
    if (!ok) return false;
    const email = String(form.get('email') ?? '').trim();
    if (email && form.get('einwilligung_email') !== true) {
      return tx('Bitte stimme der Speicherung deiner E-Mail-Adresse zu oder lass das Feld leer.');
    }
    return true;
  };

  return (
    <IntentWizardShell
      title={tx('Schaden melden')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Melde einen Schaden in deiner Gemeinde — ganz ohne Anmeldung.'),
        needs: [tx('Ort des Schadens'), tx('Kurze Beschreibung'), tx('Optional: Fotos')],
      }}
    >
      <WizardStep label={tx('Kategorie')} description={tx('Was für ein Schaden ist es?')}>
        <div className="space-y-4">
          {isDanger && <EmergencyNotice />}
          <Bound form={form} name="kategorie" />
          <StepNav onNext={() => flow.validateStep(1)} nextStepLabel={tx('Ort')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Ort')} description={tx('Tippe auf die Karte, wo der Schaden ist.')}>
        <div className="space-y-4">
          {isDanger && <EmergencyNotice />}
          <Bound form={form} name="ort" />
          <Bound form={form} name="ortsbeschreibung" hint={tx('z. B. „vor Hausnummer 12“')} />
          <StepNav onNext={() => flow.validateStep(2)} nextStepLabel={tx('Beschreibung')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Beschreibung')} description={tx('Beschreibe kurz, was du gesehen hast.')}>
        <div className="space-y-4">
          {isDanger && <EmergencyNotice />}
          <Bound form={form} name="beschreibung" rows={5} />
          <StepNav onNext={() => flow.validateStep(3)} nextStepLabel={tx('Fotos')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Fotos')} description={tx('Optional: füge bis zu drei Fotos hinzu.')}>
        <div className="space-y-4">
          <Bound form={form} name="foto_1" />
          <Bound form={form} name="foto_2" />
          <Bound form={form} name="foto_3" />
          <StepNav onNext={() => flow.validateStep(4)} nextStepLabel={tx('Kontakt')} />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Kontakt')}
        description={tx('Optional: Wenn du eine Rückmeldung möchtest, gib deinen Namen und deine E-Mail an.')}
      >
        <div className="space-y-4">
          <Bound form={form} name="vorname" />
          <Bound form={form} name="nachname" />
          <Bound form={form} name="email" />
          <Bound form={form} name="einwilligung_email" />
          <StepNav onNext={validateContact} nextStepLabel={tx('Prüfen')} />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        <div className="space-y-4">
          {isDanger && <EmergencyNotice />}
          {!flow.submit.done && (
            <SummaryStep
              forms={flow.formList}
              submit={flow.submit}
              items={[{ key: 'status', label: tx('Status'), value: tx('Neu') }]}
              whatHappensNext={tx('Dein Hinweis geht an die Gemeinde. Du erhältst eine Vorgangsnummer.')}
            />
          )}
        </div>
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          title={tx('Danke für deine Meldung!')}
          whatHappensNext={tx('Notiere dir die Vorgangsnummer. Das Bauhof-Team kümmert sich darum.')}
          next={[{ label: tx('Weiteren Schaden melden'), onClick: () => flow.reset() }, { label: tx('Zum Dashboard'), href: '#/' }]}
        />
      )}
    </IntentWizardShell>
  );
}
