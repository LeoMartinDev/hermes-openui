import { tagSchemaId } from "@openuidev/react-lang";
import { z } from "zod/v4";

// Containers (Stack, Row, Grid, Card, Collapsible) accept any component, including
// other containers. library.tsx registers every component here; the lazy union
// avoids import cycles between containers. The prompt shows it as `Block[]`.
const blocks: z.core.$ZodType[] = [];

export function registerBlocks(...refs: z.core.$ZodType[]) {
  blocks.push(...refs);
}

const block = z.lazy(() =>
  z.union(blocks as unknown as [z.ZodType, z.ZodType, ...z.ZodType[]]),
);
tagSchemaId(block, "Block");

export const Children = z.array(block);
