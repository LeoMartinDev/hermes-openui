import {
  type DirectiveProps,
  type PluginContext,
  TRANSCRIPT_DIRECTIVE_AREA,
} from "@hermes/plugin-sdk";
import { makeDirective } from "./directive";

export default {
  id: "hermes-openui", // = folder name = backend plugin name
  name: "OpenUI",
  register(ctx: PluginContext) {
    const OpenUIDirective = makeDirective(ctx);
    ctx.register({
      id: "directive",
      area: TRANSCRIPT_DIRECTIVE_AREA,
      data: {
        name: "openui",
        render: (props: DirectiveProps) => <OpenUIDirective {...props} />,
      },
    });
  },
};
