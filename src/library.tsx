import { createLibrary } from "@openuidev/react-lang";
import { Badge } from "./components/badge/badge";
import { registerBlocks } from "./components/block";
import { Button } from "./components/button/button";
import { Callout } from "./components/callout/callout";
import { Card } from "./components/card/card";
import { Checklist } from "./components/checklist/checklist";
import { Choice } from "./components/choice/choice";
import { Collapsible } from "./components/collapsible/collapsible";
import { FollowUps } from "./components/follow-ups/follow-ups";
import { Form } from "./components/form/form";
import { Grid } from "./components/grid/grid";
import { Heading } from "./components/heading/heading";
import { Input } from "./components/input/input";
import { KeyValue } from "./components/key-value/key-value";
import { Link } from "./components/link/link";
import { Row } from "./components/row/row";
import { Select } from "./components/select/select";
import { Separator } from "./components/separator/separator";
import { Slider } from "./components/slider/slider";
import { Stack } from "./components/stack/stack";
import { Stat } from "./components/stat/stat";
import { Table } from "./components/table/table";
import { Text } from "./components/text/text";

const components = [
  Stack,
  Row,
  Grid,
  Card,
  Collapsible,
  Separator,
  Heading,
  Text,
  Badge,
  Link,
  Callout,
  Stat,
  Table,
  Checklist,
  KeyValue,
  FollowUps,
  Button,
  Form,
  Input,
  Select,
  Choice,
  Slider,
];

registerBlocks(...components.map((c) => c.ref));

export const library = createLibrary({
  root: "Stack",
  components,
  componentGroups: [
    {
      name: "Layout",
      components: ["Stack", "Row", "Grid", "Card", "Collapsible", "Separator"],
      notes: [
        "- root is always a Stack. One Card per item (a mail, a coin, a device).",
        "- Inside a Card: Row for side-by-side bits (name left, date right with justify between), Separator between parts.",
        "- Grid for tiles of equal weight (figures, products); Collapsible for details the user may skip.",
      ],
    },
    {
      name: "Content",
      components: ["Heading", "Text", "Badge", "Link", "Callout"],
      notes: [
        "- Start the answer with one Heading.",
        "- Tones: danger = urgent or negative, warning = to handle, info = informational, success = done or positive, neutral = plain.",
        "- Use the same tone for an item's Card and its status Badge.",
      ],
    },
    {
      name: "Data",
      components: ["Stat", "Table", "Checklist", "KeyValue"],
      notes: [
        "- Stat change keeps its sign (+2,4 % / -1,1 %); never add arrows or colors yourself.",
        "- Format numbers the French way: 1 250 €, 3,2 %.",
      ],
    },
    {
      name: "Interactive",
      components: [
        "FollowUps",
        "Button",
        "Form",
        "Input",
        "Select",
        "Choice",
        "Slider",
      ],
      notes: [
        "- FollowUps at the end of an answer with 2-4 short next questions in the user's voice.",
        "- Button for one explicit action.",
        "- Form only when you need details before a big answer.",
      ],
    },
  ],
});
