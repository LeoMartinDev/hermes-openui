import { expect, test } from "bun:test";
import { createParser, Renderer } from "@openuidev/react-lang";
import { renderToStaticMarkup } from "react-dom/server";
import { EXAMPLES } from "../src/examples";
import { library } from "../src/library";

const parser = createParser(library.toJSONSchema(), library.root);

test.each(EXAMPLES.map((source) => [source.split("\n")[1], source]))(
  "recipe parses without errors: %s",
  (_, source) => {
    expect(parser.parse(source).meta.errors).toEqual([]);
  },
);

test.each(EXAMPLES.map((source) => [source.split("\n")[1], source]))(
  "recipe renders with theme colors only: %s",
  (_, source) => {
    const html = renderToStaticMarkup(
      <Renderer response={source} library={library} />,
    );
    expect(html.length).toBeGreaterThan(200);
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  },
);

test("an unknown component is reported", () => {
  const { errors } = parser.parse(
    'root = Stack([w])\nw = Weather("Lyon")',
  ).meta;
  expect(errors.some((e) => e.code === "unknown-component")).toBe(true);
});

test("the prompt lists every component and shows containers as Block[]", () => {
  const prompt = library.prompt();
  for (const name of Object.keys(library.components)) {
    expect(prompt).toContain(`${name}(`);
  }
  expect(prompt).toContain("Stack(children: Block[]");
});
