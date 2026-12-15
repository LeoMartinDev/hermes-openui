import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ChoiceView } from "./choice";

test("single choice uses native radio inputs", () => {
  const html = renderToStaticMarkup(
    <ChoiceView
      name="duration"
      label="Durée"
      options={["Week-end", "1 semaine"]}
      value="1 semaine"
    />,
  );
  expect(html).toContain('type="radio"');
  expect(html).not.toContain('type="checkbox"');
  expect(html).toContain("Durée");
  expect(html).toMatch(/type="radio"[^>]*checked="" value="1 semaine"/);
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("multiple choice uses native checkbox inputs and shows read-only values", () => {
  const html = renderToStaticMarkup(
    <ChoiceView
      name="interests"
      label="Centres d'intérêt"
      options={["Culture", "Gastronomie", "Nature"]}
      multiple
      value={["Culture", "Nature"]}
    />,
  );
  expect(html.match(/type="checkbox"/g)?.length).toBe(3);
  expect(html).toMatch(/checked="" value="Culture"/);
  expect(html).toMatch(/checked="" value="Nature"/);

  const readOnly = renderToStaticMarkup(
    <ChoiceView
      label="Centres d'intérêt"
      options={["Culture", "Nature"]}
      multiple
      value={["Culture", "Nature"]}
      readOnly
    />,
  );
  expect(readOnly).not.toContain("<input");
  expect(readOnly).toContain("Culture, Nature");
});
