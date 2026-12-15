import {
  defineComponent,
  useFormName,
  useGetFieldValue,
  useSetDefaultValue,
  useSetFieldValue,
} from "@openuidev/react-lang";
import { useId } from "react";
import { z } from "zod/v4";
import { formatWithUnit, sliderDefaultValue } from "../../format";
import { useFormUi } from "../form/form-context";
import { FieldError, LABEL_STYLE, ReadOnlyField } from "../form/field-ui";
import { TONE_COLOR } from "../tone";

export function SliderView({
  name,
  label,
  min,
  max,
  step,
  unit,
  value,
  onChange,
  readOnly = false,
  error,
}: {
  name?: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  value?: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  error?: string;
}) {
  const id = useId();
  const safeStep =
    typeof step === "number" && Number.isFinite(step) && step > 0 ? step : 1;
  const current =
    typeof value === "number" && Number.isFinite(value)
      ? value
      : sliderDefaultValue(min, max, safeStep);
  const display = formatWithUnit(current, unit);

  if (readOnly) return <ReadOnlyField label={label} value={display} />;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <label htmlFor={id} style={LABEL_STYLE}>
          {label}
        </label>
        <span
          style={{
            fontSize: "0.875rem",
            fontWeight: 500,
            color: "var(--ui-text-primary)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {display}
        </span>
      </div>
      <input
        id={id}
        name={name}
        type="range"
        min={min}
        max={max}
        step={safeStep}
        value={current}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange?.(Number(event.target.value))}
        style={{
          width: "100%",
          accentColor: "var(--houi-accent, var(--ui-accent))",
          cursor: "pointer",
          borderColor: error ? TONE_COLOR.danger : undefined,
        }}
      />
      <FieldError error={error} />
    </div>
  );
}

function SliderConnected({
  name,
  label,
  min,
  max,
  step,
  unit,
}: {
  name: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
}) {
  const formName = useFormName();
  const getFieldValue = useGetFieldValue();
  const setFieldValue = useSetFieldValue();
  const ui = useFormUi();
  const safeStep =
    typeof step === "number" && Number.isFinite(step) && step > 0 ? step : 1;
  const fallback = sliderDefaultValue(min, max, safeStep);
  const stored = getFieldValue(formName, name);
  const value =
    typeof stored === "number" && Number.isFinite(stored) ? stored : fallback;
  useSetDefaultValue({
    formName,
    componentType: "Slider",
    name,
    existingValue: stored,
    defaultValue: fallback,
  });

  if (ui.locked) {
    const lockedValue = ui.submittedValues?.[name];
    return (
      <SliderView
        label={label}
        min={min}
        max={max}
        step={safeStep}
        unit={unit}
        value={
          typeof lockedValue === "number" && Number.isFinite(lockedValue)
            ? lockedValue
            : value
        }
        readOnly
      />
    );
  }

  return (
    <SliderView
      name={name}
      label={label}
      min={min}
      max={max}
      step={safeStep}
      unit={unit}
      value={value}
      error={ui.errors[name]}
      onChange={(next) => {
        ui.clearError(name);
        setFieldValue(formName, "Slider", name, next, false);
      }}
    />
  );
}

export const Slider = defineComponent({
  name: "Slider",
  description:
    "Range input, only inside a Form. min, max, optional step and unit; shows the current value in French number format with its unit.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    min: z.number(),
    max: z.number(),
    step: z.number().optional(),
    unit: z.string().optional(),
  }),
  component: ({ props }) => <SliderConnected {...props} />,
});
