import {
  defineComponent,
  useFormName,
  useGetFieldValue,
  useSetDefaultValue,
  useSetFieldValue,
} from "@openuidev/react-lang";
import { useId } from "react";
import { z } from "zod/v4";
import { useFormUi } from "../form/form-context";
import { LABEL_STYLE, ReadOnlyField } from "../form/field-ui";

const EMPTY_SELECTION: string[] = [];

function selectedValues(
  value: string | string[] | undefined,
  multiple: boolean,
): string[] {
  if (multiple) {
    return Array.isArray(value)
      ? value.filter((entry): entry is string => typeof entry === "string")
      : [];
  }
  return typeof value === "string" && value !== "" ? [value] : [];
}

export function ChoiceView({
  name,
  label,
  options,
  multiple = false,
  value,
  onChange,
  readOnly = false,
}: {
  name?: string;
  label: string;
  options: string[];
  multiple?: boolean;
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  readOnly?: boolean;
}) {
  const id = useId();
  const current = selectedValues(value, multiple);

  if (readOnly) {
    return <ReadOnlyField label={label} value={current.join(", ")} />;
  }

  const toggle = (option: string) => {
    if (!multiple) {
      onChange?.(option);
      return;
    }
    const selected = new Set(current);
    if (selected.has(option)) selected.delete(option);
    else selected.add(option);
    onChange?.(options.filter((entry) => selected.has(entry)));
  };

  return (
    <fieldset
      style={{
        border: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minWidth: 0,
      }}
    >
      <legend style={{ ...LABEL_STYLE, padding: 0 }}>{label}</legend>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px" }}>
        {options.map((option, index) => {
          const checked = current.includes(option);
          return (
            <label
              key={`${index}-${option}`}
              htmlFor={`${id}-${index}`}
              style={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "inherit",
                fontSize: "0.875rem",
                color: "var(--ui-text-primary)",
                cursor: "pointer",
              }}
            >
              {/* Native input kept for keyboard and screen readers; the box
                  is drawn with theme colors (a native one stays white in dark mode). */}
              <input
                id={`${id}-${index}`}
                type={multiple ? "checkbox" : "radio"}
                name={name ?? id}
                value={option}
                checked={checked}
                onChange={() => toggle(option)}
                style={{
                  position: "absolute",
                  opacity: 0,
                  margin: 0,
                  pointerEvents: "none",
                }}
              />
              <span
                aria-hidden
                style={{
                  flex: "none",
                  width: 16,
                  height: 16,
                  borderRadius: multiple ? 4 : "50%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: multiple ? 11 : 8,
                  lineHeight: 1,
                  color: "var(--houi-accent, var(--ui-accent))",
                  border: checked
                    ? "1.5px solid var(--houi-accent, var(--ui-accent))"
                    : "1.5px solid var(--ui-stroke-primary, var(--ui-text-tertiary))",
                  background: checked
                    ? "color-mix(in srgb, var(--houi-accent, var(--ui-accent)) 18%, transparent)"
                    : "transparent",
                }}
              >
                {checked ? (multiple ? "✓" : "●") : ""}
              </span>
              {option}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ChoiceConnected({
  name,
  label,
  options,
  multiple,
}: {
  name: string;
  label: string;
  options: string[];
  multiple?: boolean;
}) {
  const formName = useFormName();
  const getFieldValue = useGetFieldValue();
  const setFieldValue = useSetFieldValue();
  const ui = useFormUi();
  const isMultiple = multiple === true;
  const stored = getFieldValue(formName, name);
  const value: string | string[] = isMultiple
    ? Array.isArray(stored)
      ? stored.filter((entry): entry is string => typeof entry === "string")
      : EMPTY_SELECTION
    : typeof stored === "string"
      ? stored
      : "";
  useSetDefaultValue({
    formName,
    componentType: "Choice",
    name,
    existingValue: stored,
    defaultValue: isMultiple ? EMPTY_SELECTION : "",
  });

  if (ui.locked) {
    const lockedValue = ui.submittedValues?.[name];
    return (
      <ChoiceView
        label={label}
        options={options}
        multiple={isMultiple}
        value={
          isMultiple
            ? Array.isArray(lockedValue)
              ? lockedValue.filter(
                  (entry): entry is string => typeof entry === "string",
                )
              : value
            : typeof lockedValue === "string"
              ? lockedValue
              : value
        }
        readOnly
      />
    );
  }

  return (
    <ChoiceView
      name={name}
      label={label}
      options={options}
      multiple={isMultiple}
      value={value}
      onChange={(next) => {
        ui.clearError(name);
        setFieldValue(formName, "Choice", name, next, false);
      }}
    />
  );
}

export const Choice = defineComponent({
  name: "Choice",
  description:
    "Radio group (single choice default) or checkbox group (multiple true), only inside a Form.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    options: z.array(z.string()),
    multiple: z.boolean().optional(),
  }),
  component: ({ props }) => <ChoiceConnected {...props} />,
});
