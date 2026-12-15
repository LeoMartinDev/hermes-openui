import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FollowUpsView } from "./follow-ups";

test("renders one pill button per suggestion", () => {
  const html = renderToStaticMarkup(
    <FollowUpsView items={["Plutôt économique", "Avec des enfants"]} />,
  );
  expect(html).toContain("<button");
  expect(html).toContain("Plutôt économique");
  expect(html).toContain("Avec des enfants");
  expect(html).toContain("border-radius:999px");
  expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

test("all buttons are disabled after a click", () => {
  const html = renderToStaticMarkup(
    <FollowUpsView items={["Oui", "Non"]} disabled />,
  );
  expect(html.match(/disabled=""/g)?.length).toBe(2);
});

test("a failed send shows the muted error line", () => {
  const html = renderToStaticMarkup(<FollowUpsView items={["Oui"]} failed />);
  expect(html).toContain(
    "Impossible d&#x27;envoyer : ouvre ce chat puis réessaie.",
  );
  expect(html).toContain("var(--ui-text-tertiary)");
});
