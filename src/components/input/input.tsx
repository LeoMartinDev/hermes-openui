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

export function InputView({
  name,
  label,
  placeholder,
  required = false,
  value = "",
  onChange,
  readOnly = false,
  error,
}: {
  name?: string;
  label: string;
  placeholder?: string;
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
      <input
        id={id}
        name={name}
        type="text"
        value={value}
        placeholder={placeholder}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        onChange={(event) => onChange?.(event.target.value)}
        style={{
          ...INPUT_STYLE,
          borderColor: error ? TONE_COLOR.danger : undefined,
        }}
      />
      <FieldError error={error} />
    </div>
  );
}

function InputConnected({
  name,
  label,
  placeholder,
  required,
}: {
  name: string;
  label: string;
  placeholder?: string;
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
    componentType: "Input",
    name,
    existingValue: stored,
    defaultValue: "",
  });

  if (ui.locked) {
    const lockedValue = ui.submittedValues?.[name];
    return (
      <InputView
        label={label}
        value={typeof lockedValue === "string" ? lockedValue : value}
        readOnly
      />
    );
  }

  return (
    <InputView
      name={name}
      label={label}
      placeholder={placeholder}
      required={required}
      value={value}
      error={ui.errors[name]}
      onChange={(next) => {
        ui.clearError(name);
        setFieldValue(formName, "Input", name, next, false);
      }}
    />
  );
}

export const Input = defineComponent({
  name: "Input",
  description:
    "Text input field, only inside a Form. name is the field key, label shows above, required blocks submit until filled.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    placeholder: z.string().optional(),
    required: z.boolean().optional(),
  }),
  component: ({ props }) => <InputConnected {...props} />,
});
