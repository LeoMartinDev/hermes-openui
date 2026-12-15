// Recipes: compositions the agent copies. They go into the generated prompt and
// tests check that each one parses and renders.

export const MAILS = `root = Stack([title, m1, m2])
title = Heading("Mails importants", "2 mails, 1 à traiter")
m1 = Card([m1top, m1subject, m1summary, m1tags], "danger")
m1top = Row([Text("Impots.gouv", "strong"), Text("12 déc.", "muted")], "between")
m1subject = Text("Avis de taxe foncière", "title")
m1summary = Text("Payer 812 € avant le 15 décembre.")
m1tags = Row([Badge("Urgent", "danger"), Badge("Facture")])
m2 = Card([m2top, m2subject, m2summary, m2tags], "info")
m2top = Row([Text("SNCF Connect", "strong"), Text("11 déc.", "muted")], "between")
m2subject = Text("Votre billet Lyon → Paris", "title")
m2summary = Text("Billet du 20 décembre, rien à faire.")
m2tags = Row([Badge("Info", "info"), Badge("Voyage")])`;

export const FIGURES = `root = Stack([title, tiles, alert])
title = Heading("Crypto", "Prix à 9 h, variation sur 24 h")
tiles = Grid([btc, eth, sol], 3)
btc = Card([Stat("Bitcoin", "61 250 €", "+2,4 %")])
eth = Card([Stat("Ethereum", "2 310 €", "-1,1 %")])
sol = Card([Stat("Solana", "142 €", "0 %")])
alert = Callout("warning", "Ethereum recule", "-6 % sur 7 jours, sous sa moyenne du mois.")`;

export const LIST = `root = Stack([title, card, more])
title = Heading("Liste d'achat appart", "3 articles, 1 acheté")
card = Card([Checklist(items)])
items = [{label: "Passerelle Zigbee", done: true, note: "35 €"}, {label: "Prises Zigbee", note: "4 × 12 €"}, {label: "Capteur de porte", note: "18 €"}]
more = Collapsible("Comparatif des passerelles", [table])
table = Table(["Modèle", "Prix", "Portée"], [["SONOFF ZBDongle-E", "35 €", "Bonne"], ["ConBee III", "45 €", "Très bonne"]])`;

export const SHEET = `root = Stack([title, card])
title = Heading("Capteur de porte", "Fiche produit")
card = Card([name, facts, Separator(), source])
name = Text("Aqara Door and Window Sensor", "title")
facts = KeyValue([{label: "Protocole", value: "Zigbee 3.0"}, {label: "Pile", value: "CR1632"}, {label: "Prix", value: "18 €"}])
source = Link("Fiche sur aqara.com", "https://www.aqara.com")`;

export const CHARTS = `root = Stack([title, figures, revenue, mix])
title = Heading("Revenus 2026", "6 derniers mois, en euros")
figures = Grid([subs, services], 2)
subs = Card([subsStat, subsSpark])
subsStat = Stat("Abonnements", "12 480 €", "+8,2 % sur 6 mois")
subsSpark = Sparkline([9200, 9800, 10400, 11100, 11800, 12480])
services = Card([servStat, servSpark])
servStat = Stat("Prestations", "6 300 €", "-3,1 % sur 6 mois")
servSpark = Sparkline([7400, 7200, 6900, 6800, 6500, 6300])
revenue = LineChart(["juin", "juil.", "août", "sept.", "oct.", "nov."], [{name: "Abonnements (€)", values: [9200, 9800, 10400, 11100, 11800, 12480]}, {name: "Prestations (€)", values: [7400, 7200, 6900, 6800, 6500, 6300]}])
mix = DonutChart([{label: "Abonnements", value: 12480}, {label: "Prestations", value: 6300}, {label: "Formations", value: 2100}], "20 880 €")`;

export const INTERACTIVE = `root = Stack([title, form, follow])
title = Heading("Préparer un voyage", "Quelques détails pour construire un itinéraire")
form = Form("trip", "Ton voyage", [dest, duration, budget, interests], "Proposer")
dest = Input("destination", "Destination", "Lyon, Lisbonne…", true)
duration = Select("duration", "Durée", ["Week-end", "1 semaine", "2 semaines"], true)
budget = Slider("budget", "Budget", 200, 3000, 100, "€")
interests = Choice("interests", "Centres d'intérêt", ["Culture", "Gastronomie", "Nature", "Vie nocturne"], true)
follow = FollowUps(["Plutôt économique", "Avec des enfants", "Sans voiture"])`;

export const EXAMPLES = [MAILS, FIGURES, LIST, SHEET, CHARTS, INTERACTIVE];
