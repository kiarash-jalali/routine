"use client";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { LogTotals } from "@/components/food/LogTotals";
import { QuickAddSheet } from "@/components/food/QuickAddSheet";
import { useLanguage } from "@/components/preferences/LanguageProvider";
import { Button, ErrorNotice } from "@/components/ui";
import { SectionCard } from "./SectionCard";
import type { MealSlot } from "@/lib/nutrition/log";
import { PlannedMeals } from "./PlannedMeals";
import { useTodayContext } from "./TodayContext";

/**
 * Today's food: calories and protein against targets, planned meals
 * ("Ate as planned") and quick add.
 */
export function MealsSection() {
  const { t } = useLanguage();
  const { food } = useTodayContext();
  const [adding, setAdding] = useState(false);
  const [slot, setSlot] = useState<MealSlot | null>(null);
  if (!food.visible) return null;

  return (
    <SectionCard
      area="food"
      icon="food"
      title={t("foodLog.todayTitle")}
      link={{ href: "/food", label: t("foodLog.openLog") }}
    >
      <div>
        <LogTotals targets={food.targets} totals={food.totals} />
      </div>
      <PlannedMeals
        onSomethingElse={(value) => {
          setSlot(value);
          setAdding(true);
        }}
      />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          variant="area"
          onClick={() => {
            setSlot(null);
            setAdding(true);
          }}
        >
          <Icon name="plus" size={18} weight="bold" />
          {t("foodLog.add")}
        </Button>
        {food.undo && !adding && (
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted" role="status">
            <bdi>{t("foodLog.logged", { label: food.undo.label })}</bdi>
            <Button size="sm" variant="ghost" disabled={food.busy} onClick={() => void food.undoLast()}>
              {t("foodLog.undo")}
            </Button>
          </p>
        )}
      </div>
      {food.failed && !adding && (
        <div className="mt-3">
          <ErrorNotice>{t("common.error")}</ErrorNotice>
        </div>
      )}
      <QuickAddSheet
        open={adding}
        onClose={() => setAdding(false)}
        catalog={null}
        recent={food.recent}
        busy={food.busy}
        error={food.failed}
        initialSlot={slot}
        onAdd={async (draft) => {
          const ok = await food.add(draft);
          if (ok) setAdding(false);
          return ok;
        }}
      />
    </SectionCard>
  );
}
