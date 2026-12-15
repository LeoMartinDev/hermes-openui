import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FormView } from "./form";
import {
  collectFormFields,
  formatFieldAnswer,
  formatFormMessage,
  normalizeFieldValues,
  parseSubmittedForm,
  REQUIRED_MESSAGE,
  validateFormFields,
} from "./form-logic";

const tripFields = collectFormFields([
  {
    type: "element",
    typeName: "Input",
    props: {
      name: "destination",
      label: "Destination",
      required: true,
    },
  },
  {
    type: "element",
    typeName: "Select",
    props: {
      name: "duration",
      label: "Durée",
      options: ["Week-end", "1 semaine"],
      required: true,
    },
  },
  {
    type: "element",
    typeName: "Card",
    props: {
      children: [
        {
          type: "element",
          typeName: "Slider",
          props: {
            name: "budget",
            label: "Budget",
            min: 200,
            max: 3000,
            step: 100,
            unit: "€",
          },
        },
      ],
    },
  },
  {
    type: "element",
    typeName: "Choice",
    props: {
      name: "interests",
      label: "Centres d'intérêt",
      options: ["Culture", "Gastronomie", "Nature"],
      multiple: true,
    },
  },
]);

test("collects field specs in order, including inside containers", () => {
  expect(tripFields.map((field) => `${field.kind}:${field.name}`)).toEqual([
    "Input:destination",
    "Select:duration",
    "Slider:budget",
    "Choice:interests",
  ]);
  expect(tripFields[2].unit).toBe("€");
  expect(tripFields[3].multiple).toBe(true);
  expect(tripFields[0].required).toBe(true);
});

test("formats the submitted message with French values and skips empty optional fields", () => {
  const message = formatFormMessage("Ton voyage", tripFields, {
    destination: "  Lisbonne ",
    duration: "1 semaine",
    budget: 1500,
    interests: ["Culture", "Gastronomie"],
  });
  expect(message).toBe(
    [
      "Ton voyage",
      "- Destination: Lisbonne",
      "- Durée: 1 semaine",
      "- Budget: 1\u202f500 €",
      "- Centres d'intérêt: Culture, Gastronomie",
    ].join("\n"),
  );
  expect(
    formatFormMessage("Ton voyage", tripFields, {
      destination: "Lisbonne",
      duration: "Week-end",
      budget: 200,
      interests: [],
    }),
  ).toBe(
    "Ton voyage\n- Destination: Lisbonne\n- Durée: Week-end\n- Budget: 200 €",
  );
});

test("required fields block submit with an inline error", () => {
  const values = normalizeFieldValues(tripFields, {
    destination: "   ",
    duration: "",
    interests: [],
  });
  expect(validateFormFields(tripFields, values)).toEqual({
    destination: REQUIRED_MESSAGE,
    duration: REQUIRED_MESSAGE,
  });
  const valid = normalizeFieldValues(tripFields, {
    destination: "Lisbonne",
    duration: "Week-end",
    budget: 900,
    interests: ["Nature"],
  });
  expect(validateFormFields(tripFields, valid)).toEqual({});
});

test("field answers and defaults are normalized per field type", () => {
  expect(formatFieldAnswer(tripFields[0], "  Lyon  ")).toBe("Lyon");
  expect(formatFieldAnswer(tripFields[1], "2 semaines")).toBe("2 semaines");
  expect(formatFieldAnswer(tripFields[2], 1500)).toBe("1\u202f500 €");
  expect(formatFieldAnswer(tripFields[3], ["Culture", "Nature"])).toBe(
    "Culture, Nature",
  );
  expect(normalizeFieldValues(tripFields, {})).toEqual({
    destination: "",
    duration: "",
    budget: 1600,
    interests: [],
  });
});

test("saved submitted forms are parsed defensively", () => {
  expect(
    parseSubmittedForm({ submitted: true, values: { destination: "Lyon" } }),
  ).toEqual({ submitted: true, values: { destination: "Lyon" } });
  expect(parseSubmittedForm({ submitted: false, values: {} })).toBeNull();
  expect(parseSubmittedForm({ submitted: true, values: [] })).toBeNull();
  expect(parseSubmittedForm(null)).toBeNull();
});

test("FormView renders fields, submit label, locked and failure states", () => {
  const html = renderToStaticMarkup(
    <FormView title="Ton voyage" submitLabel="Proposer">
      <span>champ</span>
    </FormView>,
  );
  expect(html).toContain("<form");
  expect(html).toContain("Ton voyage");
  expect(html).toContain("champ");
  expect(html).toContain("Proposer");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);

  const locked = renderToStaticMarkup(
    <FormView title="Ton voyage" locked failed>
      <span>champ</span>
    </FormView>,
  );
  expect(locked).toContain('disabled=""');
  expect(locked).toContain("Envoyer");
  expect(locked).toContain("ouvre ce chat puis réessaie.");
});
