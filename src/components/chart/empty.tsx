import { t } from "../../i18n";

export function ChartEmpty() {
  return (
    <div style={{ fontSize: "0.8125rem", color: "var(--ui-text-tertiary)" }}>
      {t.noData}
    </div>
  );
}
