import { expect, test } from "bun:test";
import { createParser } from "@openuidev/react-lang";
import { EXAMPLE, library } from "../src/library";

const parser = createParser(library.toJSONSchema(), library.root);

test("the example parses without errors", () => {
  expect(parser.parse(EXAMPLE).meta.errors).toEqual([]);
});

test("an unknown component is reported", () => {
  const { errors } = parser.parse(
    'root = Stack([w])\nw = Weather("Lyon")',
  ).meta;
  expect(errors.some((e) => e.code === "unknown-component")).toBe(true);
});

test("the prompt lists every component", () => {
  const prompt = library.prompt();
  for (const name of ["Stack", "Heading", "MailCard", "Badge"]) {
    expect(prompt).toContain(`${name}(`);
  }
});
