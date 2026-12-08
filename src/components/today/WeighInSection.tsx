"use client";
import { useState } from "react";
import { NumberField, RANGES, readNumber } from "@/components/body/fields";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { Button, ErrorNotice } from "@/components/ui";
import { SectionCard } from "./SectionCard";
import { useTodayContext } from "./TodayContext";

/**
 * Compact weigh-in: shown only to people with a body profile, until today's
 * weight is saved or the card is dismissed for the day. The waist field
 * appears only on the user's week start day.
 */
export function WeighInSection() {
  const { t } = useLanguage();
  const { weighIn } = useTodayContext();
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [submitted, setSubmitted] = useState(false);
  if (!weighIn.visible) return null;

  const weightValue = readNumber(weight, RANGES.weight);
  const waistValue = readNumber(waist, RANGES.waist);

  return (
    <SectionCard
      area="body"
      icon="body"
      title={t("dashboard.weighIn")}
      description={t(weighIn.askWaist ? "dashboard.weighInWaist" : "dashboard.weighInBody")}
      link={{ href: "/body", label: t("dashboard.weighInOpen") }}
    >
      <form
        noValidate
        className="flex flex-wrap items-start gap-3"
        onSubmit={async (event) => {
          event.preventDefault();
          setSubmitted(true);
          if (typeof weightValue !== "number" || waistValue === "invalid") return;
          const saved = await weighIn.save(weightValue, waistValue);
          if (saved) {
            setWeight("");
            setWaist("");
            setSubmitted(false);
          }
        }}
      >
        <div className="min-w-0 flex-1 basis-36">
          <NumberField
            label={t("body.weight")}
            value={weight}
            onChange={setWeight}
            range={RANGES.weight}
            showError={submitted}
            required
          />
        </div>
        {weighIn.askWaist && (
          <div className="min-w-0 flex-1 basis-36">
            <NumberField
              label={t("body.waist")}
              value={waist}
              onChange={setWaist}
              range={RANGES.waist}
              showError={submitted}
            />
          </div>
        )}
        <div className="flex w-full gap-2">
          <Button type="submit" variant="area" busy={weighIn.saving} disabled={weighIn.saving}>
            {t("common.save")}
          </Button>
          <Button variant="ghost" disabled={weighIn.saving} onClick={weighIn.dismiss}>
            {t("dashboard.weighInLater")}
          </Button>
        </div>
      </form>
      {weighIn.failed && (
        <div className="mt-3">
          <ErrorNotice>{t("common.error")}</ErrorNotice>
        </div>
      )}
    </SectionCard>
  );
}
