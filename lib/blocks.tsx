import type { ReactNode } from "react";
import { BarChart, Calendar, DonutChart, Kpis, Landscape, Notes, OrdersTable, Priorities, Quote, TextSection, Todo } from "@/components/mocks";

type Block = { name: string; wide?: boolean; render: () => ReactNode };

// The ids are used in shared links, so keep them stable.
export const BLOCKS = {
  kpi: { name: "Key numbers", wide: true, render: () => <Kpis /> },
  bars: { name: "Bar chart", render: () => <BarChart /> },
  donut: { name: "Donut chart", render: () => <DonutChart /> },
  table: { name: "Table", render: () => <OrdersTable /> },
  list: { name: "Numbered list", render: () => <Priorities /> },
  text: { name: "Heading + text", wide: true, render: () => <article><TextSection /></article> },
  image: { name: "Image", render: () => <article><Landscape /></article> },
  quote: { name: "Quote", render: () => <article><Quote /></article> },
  divider: { name: "Divider", wide: true, render: () => <article><hr /></article> },
  calendar: { name: "Calendar", wide: true, render: () => <Calendar /> },
  todo: { name: "To do", render: () => <Todo /> },
  notes: { name: "Notes", render: () => <Notes /> },
  button: { name: "Button", render: () => <button className="cta">Click me</button> },
} satisfies Record<string, Block>;

export type BlockId = keyof typeof BLOCKS;
export const BLOCK_IDS = Object.keys(BLOCKS) as BlockId[];
export const isBlockId = (id: string): id is BlockId => Object.hasOwn(BLOCKS, id);
export const getBlock = (id: BlockId): Block => BLOCKS[id];
