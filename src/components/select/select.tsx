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
import {
  FieldError,
  INPUT_STYLE,
  LABEL_STYLE,
  ReadOnlyField,
} from "../form/field-ui";
import { TONE_COLOR } from "../tone";
import { t } from "../../i18n";

export function SelectView({
  name,
  label,
  options,
  required = false,
  value = "",
  onChange,
  readOnly = false,
  error,
}: {
  name?: string;
  label: string;
  options: string[];
  required?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  error?: string;
}) {
  const id = useId();
  if (readOnly) return <ReadOnlyField label={label} value={value} />;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 4,
        minWidth: 0,
      }}
    >
      <label htmlFor={id} style={LABEL_STYLE}>
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange?.(event.target.value)}
        style={{
          ...INPUT_STYLE,
          borderColor: error ? TONE_COLOR.danger : undefined,
        }}
      >
        <option value="">{t.choose}</option>
        {options.map((option, index) => (
          <option key={`${index}-${option}`} value={option}>
            {option}
          </option>
        ))}
      </select>
      <FieldError error={error} />
    </div>
  );
}

function SelectConnected({
  name,
  label,
  options,
  required,
}: {
  name: string;
  label: string;
  options: string[];
  required?: boolean;
}) {
  const formName = useFormName();
  const getFieldValue = useGetFieldValue();
  const setFieldValue = useSetFieldValue();
  const ui = useFormUi();
  const stored = getFieldValue(formName, name);
  const value = typeof stored === "string" ? stored : "";
  useSetDefaultValue({
    formName,
    componentType: "Select",
    name,
    existingValue: stored,
    defaultValue: "",
  });

  if (ui.locked) {
    const lockedValue = ui.submittedValues?.[name];
    return (
      <SelectView
        label={label}
        options={options}
        value={typeof lockedValue === "string" ? lockedValue : value}
        readOnly
      />
    );
  }

  return (
    <SelectView
      name={name}
      label={label}
      options={options}
      required={required}
      value={value}
      error={ui.errors[name]}
      onChange={(next) => {
        ui.clearError(name);
        setFieldValue(formName, "Select", name, next, false);
      }}
    />
  );
}

export const Select = defineComponent({
  name: "Select",
  description:
    "Native dropdown, only inside a Form. options are the choices; required blocks submit until one is chosen.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    options: z.array(z.string()),
    required: z.boolean().optional(),
  }),
  component: ({ props }) => <SelectConnected {...props} />,
});
