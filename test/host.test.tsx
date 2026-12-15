import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { HostContext, useHost } from "../src/host";

function Probe() {
  const host = useHost();
  return <span>{`${host.docId}|${String(host.send("x"))}`}</span>;
}

test("useHost degrades gracefully without a provider", () => {
  const html = renderToStaticMarkup(<Probe />);
  expect(html).toContain("|false");
});

test("a provider supplies the host bridge", () => {
  const html = renderToStaticMarkup(
    <HostContext.Provider
      value={{
        docId: "demo-1",
        send: () => true,
        rest: (() => Promise.resolve({})) as never,
        openUrl: () => {},
      }}
    >
      <Probe />
    </HostContext.Provider>,
  );
  expect(html).toContain("demo-1|true");
});
