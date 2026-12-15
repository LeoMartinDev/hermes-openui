// Tests run with a French app, as on the author's machine; i18n.test.ts covers English.
Object.defineProperty(globalThis, "navigator", {
  value: { ...globalThis.navigator, language: "fr-FR" },
  configurable: true,
});
