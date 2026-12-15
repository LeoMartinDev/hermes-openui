import {
  defineComponent,
  FormNameContext,
  useGetFieldValue,
} from "@openuidev/react-lang";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { z } from "zod/v4";
import { useHost } from "../../host";
import { t } from "../../i18n";
import { SendFailure } from "../../send";
import { fetchState, updateState } from "../../state";
import { Children } from "../block";
import { FormUiContext } from "./form-context";
import {
  collectFormFields,
  formatFormMessage,
  normalizeFieldValues,
  parseSubmittedForm,
  validateFormFields,
} from "./form-logic";

export function FormView({
  name,
  title,
  children,
  submitLabel = t.submit,
  locked = false,
  failed = false,
  onSubmit,
}: {
  name?: string;
  title: string;
  children?: ReactNode;
  submitLabel?: string;
  locked?: boolean;
  failed?: boolean;
  onSubmit?: () => void;
}) {
  return (
    <form
      name={name}
      onSubmit={(event) => {
        event.preventDefault();
        if (!locked) onSubmit?.();
      }}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--houi-gap, 10px)",
        margin: 0,
        minWidth: 0,
      }}
    >
      <div
        style={{
          fontSize: "0.9375rem",
          fontWeight: 600,
          color: "var(--ui-text-primary)",
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--houi-gap, 10px)",
          minWidth: 0,
        }}
      >
        {children}
      </div>
      {failed && <SendFailure />}
      <button
        type="submit"
        disabled={locked}
        style={{
          alignSelf: "flex-start",
          padding: "6px 12px",
          borderRadius: "var(--houi-radius, 10px)",
          // Tinted like Button: the accent stays readable on its own tint in light and dark mode.
          border: "1px solid var(--houi-accent, var(--ui-accent))",
          background:
            "color-mix(in srgb, var(--houi-accent, var(--ui-accent)) 14%, transparent)",
          font: "inherit",
          fontSize: "0.875rem",
          fontWeight: 500,
          lineHeight: 1.3,
          color: "var(--houi-accent, var(--ui-accent))",
          cursor: locked ? "default" : "pointer",
          opacity: locked ? 0.55 : 1,
        }}
      >
        {submitLabel}
      </button>
    </form>
  );
}

function FormConnected({
  name,
  title,
  fields,
  submit,
  renderNode,
}: {
  name: string;
  title: string;
  fields: unknown;
  submit?: string;
  renderNode: (value: unknown) => ReactNode;
}) {
  const host = useHost();
  const getFieldValue = useGetFieldValue();
  const specs = collectFormFields(fields);
  const specsRef = useRef(specs);
  specsRef.current = specs;
  const lockedRef = useRef(false);
  const [locked, setLocked] = useState(false);
  const [submittedValues, setSubmittedValues] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!host.docId) return;
    let cancelled = false;
    fetchState(host.rest, host.docId)
      .then((state) => {
        if (cancelled || lockedRef.current) return;
        const saved = parseSubmittedForm(state[`form:${name}`]);
        if (!saved) return;
        lockedRef.current = true;
        setSubmittedValues(
          normalizeFieldValues(specsRef.current, saved.values),
        );
        setLocked(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [host.docId, host.rest, name]);

  const clearError = useCallback((fieldName: string) => {
    setErrors((previous) => {
      if (!(fieldName in previous)) return previous;
      const next = { ...previous };
      delete next[fieldName];
      return next;
    });
  }, []);

  const submitForm = () => {
    if (lockedRef.current) return;
    const rawValues: Record<string, unknown> = {};
    for (const field of specs) {
      rawValues[field.name] = getFieldValue(name, field.name);
    }
    const values = normalizeFieldValues(specs, rawValues);
    const nextErrors = validateFormFields(specs, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFailed(false);
      return;
    }
    const message = formatFormMessage(title, specs, values);
    let sent: boolean;
    try {
      sent = host.send(message);
    } catch {
      sent = false;
    }
    if (!sent) {
      setFailed(true);
      return;
    }
    lockedRef.current = true;
    setFailed(false);
    setSubmittedValues(values);
    setLocked(true);
    if (host.docId) {
      void updateState(host.rest, host.docId, `form:${name}`, {
        submitted: true,
        values,
      }).catch(() => {});
    }
  };

  const ui = useMemo(
    () => ({
      locked,
      submittedValues,
      errors,
      clearError,
    }),
    [locked, submittedValues, errors, clearError],
  );

  return (
    <FormNameContext.Provider value={name}>
      <FormUiContext.Provider value={ui}>
        <FormView
          name={name}
          title={title}
          submitLabel={submit ?? t.submit}
          locked={locked}
          failed={failed}
          onSubmit={submitForm}
        >
          {renderNode(fields)}
        </FormView>
      </FormUiContext.Provider>
    </FormNameContext.Provider>
  );
}

export const Form = defineComponent({
  name: "Form",
  description:
    "Group of fields (Input, Select, Choice, Slider) with a submit button. On submit sends one message: the title then '- label: value' lines. Use only when you need details before a big answer.",
  props: z.object({
    name: z.string(),
    title: z.string(),
    fields: Children,
    submit: z.string().optional(),
  }),
  component: ({ props, renderNode }) => (
    <FormConnected
      name={props.name}
      title={props.title}
      fields={props.fields}
      submit={props.submit}
      renderNode={renderNode}
    />
  ),
});
