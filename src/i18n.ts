// Text the plugin itself shows (the agent writes everything else in the
// conversation's language). French when the app runs in French, else English.
const EN = {
  invalidId: "OpenUI: invalid document id.",
  loading: "Loading…",
  notFound: (id: string) => `OpenUI: document "${id}" not found.`,
  sendError: "Could not send: open this chat and try again.",
  required: "This field is required.",
  submit: "Send",
  choose: "Choose…",
  noData: "No data",
  done: "done",
  todo: "to do",
  barChart: (stacked: boolean, names: string, n: number) =>
    `${stacked ? "Stacked" : "Grouped"} bar chart: ${names} over ${n} categor${n > 1 ? "ies" : "y"}.`,
  lineChart: (names: string, n: number) =>
    `Line chart: ${names} over ${n} point${n > 1 ? "s" : ""}.`,
  barList: (n: number, max: string) =>
    `Horizontal bars: ${n} item${n > 1 ? "s" : ""}, maximum ${max}.`,
  trend: (first: string, last: string) => `Trend: from ${first} to ${last}.`,
};

const FR: typeof EN = {
  invalidId: "OpenUI : identifiant de document invalide.",
  loading: "Chargement de l’interface…",
  notFound: (id) => `OpenUI : document « ${id} » introuvable.`,
  sendError: "Impossible d'envoyer : ouvre ce chat puis réessaie.",
  required: "Ce champ est obligatoire.",
  submit: "Envoyer",
  choose: "Choisir…",
  noData: "Pas de données",
  done: "fait",
  todo: "à faire",
  barChart: (stacked, names, n) =>
    `Graphique en barres ${stacked ? "empilées" : "groupées"} : ${names} sur ${n} catégorie${n > 1 ? "s" : ""}.`,
  lineChart: (names, n) =>
    `Graphique en lignes : ${names} sur ${n} point${n > 1 ? "s" : ""}.`,
  barList: (n, max) =>
    `Barres horizontales : ${n} élément${n > 1 ? "s" : ""}, maximum ${max}.`,
  trend: (first, last) => `Tendance : de ${first} à ${last}.`,
};

export function stringsFor(language: string | undefined): typeof EN {
  return language?.toLowerCase().startsWith("fr") ? FR : EN;
}

// The app's language: numbers and the strings above follow it.
export const LOCALE: string = globalThis.navigator?.language || "en-US";
export const t = stringsFor(LOCALE);
