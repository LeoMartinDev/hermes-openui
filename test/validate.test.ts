import { expect, test } from "bun:test";
import { createParser } from "@openuidev/react-lang";
import { EXAMPLES } from "../src/examples";
import { library } from "../src/library";
import { checkProgram } from "../src/validate";

const parser = createParser(library.toJSONSchema(), library.root);
const check = (source: string) => checkProgram(source, (s) => parser.parse(s));

test("every recipe passes", () => {
  for (const source of EXAMPLES) expect(check(source)).toEqual([]);
});

test("bad programs get one precise message per problem", () => {
  const problems = check(
    [
      "root = Stack([title, c1, lost])",
      'title = Heading("Test")',
      'c1 = Card([Text("a", "huge"), Weather("Lyon")])',
      'orphan = Text("jamais utilisé")',
    ].join("\n"),
  );
  expect(problems.some((p) => p.includes('"huge"'))).toBe(true);
  expect(problems.some((p) => p.includes('Unknown component "Weather"'))).toBe(
    true,
  );
  expect(problems).toContain('"lost" is used but never defined');
  expect(problems).toContain(
    '"orphan" is defined but not reachable from root (it will not show)',
  );
});

test("the root must come first and be a Stack", () => {
  expect(check('t = Text("a")\nroot = Stack([t])')[0]).toContain(
    "first statement",
  );
});
