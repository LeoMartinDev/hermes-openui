// Recipes: compositions the agent copies. They go into the generated prompt and
// tests check that each one parses and renders. The agent writes its own text
// in the language of the conversation.

export const MAILS = `root = Stack([title, m1, m2])
title = Heading("Important mail", "2 mails, 1 to handle")
m1 = Card([m1top, m1subject, m1summary, m1tags], "danger")
m1top = Row([Text("City Tax Office", "strong"), Text("Dec 12", "muted")], "between")
m1subject = Text("Property tax notice", "title")
m1summary = Text("Pay $812 before December 15.")
m1tags = Row([Badge("Urgent", "danger"), Badge("Invoice")])
m2 = Card([m2top, m2subject, m2summary, m2tags], "info")
m2top = Row([Text("Rail Europe", "strong"), Text("Dec 11", "muted")], "between")
m2subject = Text("Your ticket Lyon → Paris", "title")
m2summary = Text("Ticket for December 20, nothing to do.")
m2tags = Row([Badge("Info", "info"), Badge("Travel")])`;

export const FIGURES = `root = Stack([title, tiles, alert])
title = Heading("Crypto", "Prices at 9 am, 24 h change")
tiles = Grid([btc, eth, sol], 3)
btc = Card([Stat("Bitcoin", "$66,250", "+2.4%")])
eth = Card([Stat("Ethereum", "$2,490", "-1.1%")])
sol = Card([Stat("Solana", "$153", "0%")])
alert = Callout("warning", "Ethereum is slipping", "-6% over 7 days, below its monthly average.")`;

export const LIST = `root = Stack([title, card, more])
title = Heading("Smart home shopping list", "3 items, 1 bought")
card = Card([Checklist(items)])
items = [{label: "Zigbee gateway", done: true, note: "$35"}, {label: "Zigbee plugs", note: "4 × $12"}, {label: "Door sensor", note: "$18"}]
more = Collapsible("Gateway comparison", [table])
table = Table(["Model", "Price", "Range"], [["SONOFF ZBDongle-E", "$35", "Good"], ["ConBee III", "$45", "Very good"]])`;

export const SHEET = `root = Stack([title, card])
title = Heading("Door sensor", "Product sheet")
card = Card([name, facts, Separator(), source])
name = Text("Aqara Door and Window Sensor", "title")
facts = KeyValue([{label: "Protocol", value: "Zigbee 3.0"}, {label: "Battery", value: "CR1632"}, {label: "Price", value: "$18"}])
source = Link("Product page on aqara.com", "https://www.aqara.com")`;

export const CHARTS = `root = Stack([title, figures, revenue, mix])
title = Heading("Revenue 2026", "Last 6 months, in dollars")
figures = Grid([subs, services], 2)
subs = Card([subsStat, subsSpark])
subsStat = Stat("Subscriptions", "$12,480", "+8.2% over 6 months")
subsSpark = Sparkline([9200, 9800, 10400, 11100, 11800, 12480])
services = Card([servStat, servSpark])
servStat = Stat("Services", "$6,300", "-3.1% over 6 months")
servSpark = Sparkline([7400, 7200, 6900, 6800, 6500, 6300])
revenue = LineChart(["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"], [{name: "Subscriptions ($)", values: [9200, 9800, 10400, 11100, 11800, 12480]}, {name: "Services ($)", values: [7400, 7200, 6900, 6800, 6500, 6300]}])
mix = DonutChart([{label: "Subscriptions", value: 12480}, {label: "Services", value: 6300}, {label: "Training", value: 2100}], "$20,880")`;

export const INTERACTIVE = `root = Stack([title, form, follow])
title = Heading("Plan a trip", "A few details to build an itinerary")
form = Form("trip", "Your trip", [dest, duration, budget, interests], "Suggest")
dest = Input("destination", "Destination", "Lyon, Lisbon…", true)
duration = Select("duration", "Length", ["Weekend", "1 week", "2 weeks"], true)
budget = Slider("budget", "Budget", 200, 3000, 100, "$")
interests = Choice("interests", "Interests", ["Culture", "Food", "Nature", "Nightlife"], true)
follow = FollowUps(["On a budget", "With kids", "Without a car"])`;

export const EXAMPLES = [MAILS, FIGURES, LIST, SHEET, CHARTS, INTERACTIVE];
