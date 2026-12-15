import { t } from "../../i18n";
import { formatWithUnit, sliderDefaultValue } from "../../format";
import { isRecord } from "../../state";

export const FIELD_KINDS = ["Input", "Select", "Choice", "Slider"] as const;
export type FormFieldKind = (typeof FIELD_KINDS)[number];

export interface FormField {
  kind: FormFieldKind;
  name: string;
  label: string;
  required?: boolean;
  options?: string[];
  multiple?: boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export const REQUIRED_MESSAGE = t.required;

function isFieldKind(value: string): value is FormFieldKind {
  return (FIELD_KINDS as readonly string[]).includes(value);
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : [];
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function toFormField(
  kind: FormFieldKind,
  props: Record<string, unknown>,
): FormField | null {
  if (typeof props.name !== "string" || props.name === "") return null;
  const label =
    typeof props.label === "string" && props.label !== ""
      ? props.label
      : props.name;
  const field: FormField = { kind, name: props.name, label };
  if (props.required === true) field.required = true;
  if (kind === "Select" || kind === "Choice") {
    field.options = stringList(props.options);
  }
  if (kind === "Choice" && props.multiple === true) field.multiple = true;
  if (kind === "Slider") {
    field.min = finiteNumber(props.min) ?? 0;
    field.max = finiteNumber(props.max) ?? 100;
    const step = finiteNumber(props.step);
    if (step !== undefined && step > 0) field.step = step;
    if (typeof props.unit === "string") field.unit = props.unit;
  }
  return field;
}

// Form fields arrive as evaluated ElementNode trees; walk containers to find
// the field components in rendering order.
export function collectFormFields(nodes: unknown): FormField[] {
  const fields: FormField[] = [];
  const visit = (value: unknown) => {
    if (Array.isArray(value)) {
      for (const entry of value) visit(entry);
      return;
    }
    if (
      !isRecord(value) ||
      value.type !== "element" ||
      typeof value.typeName !== "string"
    ) {
      return;
    }
    const props = isRecord(value.props) ? value.props : {};
    if (isFieldKind(value.typeName)) {
      const field = toFormField(value.typeName, props);
      if (field) fields.push(field);
      return;
    }
    for (const prop of Object.values(props)) visit(prop);
  };
  visit(nodes);
  return fields;
}

export function defaultFieldValue(field: FormField): unknown {
  switch (field.kind) {
    case "Select":
    case "Input":
      return "";
    case "Choice":
      return field.multiple ? [] : "";
    case "Slider":
      return sliderDefaultValue(field.min ?? 0, field.max ?? 100, field.step);
  }
}

export function normalizeFieldValue(field: FormField, raw: unknown): unknown {
  switch (field.kind) {
    case "Input":
    case "Select":
      return typeof raw === "string" ? raw : "";
    case "Choice":
      if (field.multiple) return stringList(raw);
      return typeof raw === "string" ? raw : "";
    case "Slider": {
      const fallback = defaultFieldValue(field) as number;
      if (typeof raw !== "number" || !Number.isFinite(raw)) return fallback;
      const min = field.min ?? 0;
      const max = field.max ?? 100;
      return max > min ? Math.min(max, Math.max(min, raw)) : raw;
    }
  }
}

export function normalizeFieldValues(
  fields: FormField[],
  rawValues: Record<string, unknown>,
): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of fields) {
    values[field.name] = normalizeFieldValue(field, rawValues[field.name]);
  }
  return values;
}

export function formatFieldAnswer(field: FormField, value: unknown): string {
  switch (field.kind) {
    case "Input": {
      const text = normalizeFieldValue(field, value);
      return typeof text === "string" ? text.trim() : "";
    }
    case "Select": {
      const text = normalizeFieldValue(field, value);
      return typeof text === "string" ? text : "";
    }
    case "Choice": {
      if (field.multiple) {
        const selected = normalizeFieldValue(field, value);
        return Array.isArray(selected) ? selected.join(", ") : "";
      }
      const selected = normalizeFieldValue(field, value);
      return typeof selected === "string" ? selected : "";
    }
    case "Slider": {
      const number = normalizeFieldValue(field, value);
      return typeof number === "number"
        ? formatWithUnit(number, field.unit)
        : "";
    }
  }
}

export function validateFormFields(
  fields: FormField[],
  values: Record<string, unknown>,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    if (!field.required) continue;
    if (formatFieldAnswer(field, values[field.name]) === "") {
      errors[field.name] = REQUIRED_MESSAGE;
    }
  }
  return errors;
}

export function formatFormMessage(
  title: string,
  fields: FormField[],
  values: Record<string, unknown>,
): string {
  const lines = [title];
  for (const field of fields) {
    const answer = formatFieldAnswer(field, values[field.name]);
    if (answer !== "") lines.push(`- ${field.label}: ${answer}`);
  }
  return lines.join("\n");
}

export interface SubmittedForm {
  submitted: true;
  values: Record<string, unknown>;
}

export function parseSubmittedForm(value: unknown): SubmittedForm | null {
  if (!isRecord(value) || value.submitted !== true || !isRecord(value.values))
    return null;
  return { submitted: true, values: value.values };
}
