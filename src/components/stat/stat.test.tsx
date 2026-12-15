import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { StatView, trend } from "./stat";

test("the sign of the change decides the tone", () => {
  expect(trend("+2,4 %")).toBe("success");
  expect(trend("3 %")).toBe("success");
  expect(trend("-1,1 %")).toBe("danger");
  expect(trend("−0,5 % sur 7 j")).toBe("danger");
  expect(trend("0 %")).toBe("neutral");
  expect(trend("+0,0 %")).toBe("neutral");
  expect(trend(undefined)).toBe("neutral");
});

test("a falling value shows a red down arrow", () => {
  const html = renderToStaticMarkup(
    <StatView label="Ethereum" value="2 310 €" change="-1,1 %" />,
  );
  expect(html).toContain("▼ -1,1 %");
  expect(html).toContain("var(--ui-red)");
});
