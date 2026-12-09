import type { AnnotationLayerKey, AnatomyEssay } from "../types/studio";
import { ANATOMY_TASK1_AND_GT_ESSAYS } from "./anatomyTask1Essays";
import {
  ANATOMY_TASK2_ESSAYS,
  BAND_65_VS_80_COMPARISON,
} from "./anatomyTask2Essays";

export const ANATOMY_ESSAYS: AnatomyEssay[] = [
  ...ANATOMY_TASK1_AND_GT_ESSAYS,
  ...ANATOMY_TASK2_ESSAYS,
];

export { BAND_65_VS_80_COMPARISON };

export interface AnnotationLayerMeta {
  key: AnnotationLayerKey;
  label: string;
  chipClass: string;
  highlightClass: string;
}

export const ANNOTATION_LAYER_META: AnnotationLayerMeta[] = [
  {
    key: "thesis",
    label: "Thesis / Overview",
    chipClass:
      "border-[var(--primary-forest)] bg-[var(--sage-soft)] text-[var(--primary-forest)]",
    highlightClass:
      "bg-[var(--sage-soft)] border-b-2 border-solid border-[var(--primary-forest)] px-1 rounded-xs",
  },
  {
    key: "topic_sentence",
    label: "Topic sentences",
    chipClass:
      "border-[var(--dusty-blue)] bg-[var(--blue-soft)] text-[var(--blue-ink)]",
    highlightClass:
      "bg-[var(--blue-soft)] underline decoration-dashed decoration-[var(--dusty-blue)] decoration-2 underline-offset-4 px-0.5 rounded-xs",
  },
  {
    key: "linking",
    label: "Linking expressions",
    chipClass:
      "border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage-ink)]",
    highlightClass:
      "bg-[var(--sage-soft)] underline decoration-double decoration-[var(--sage)] decoration-1 underline-offset-4 px-1 rounded-xs",
  },
  {
    key: "advanced_vocab",
    label: "Advanced vocabulary",
    chipClass:
      "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold-ink)]",
    highlightClass:
      "bg-[var(--gold-soft)] underline decoration-dotted decoration-[var(--gold)] decoration-2 underline-offset-4 px-1 rounded-xs",
  },
  {
    key: "collocation",
    label: "Collocations",
    chipClass:
      "border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber-ink)]",
    highlightClass:
      "bg-[var(--amber-soft)] border-b border-solid border-[var(--amber)] px-1 rounded-xs",
  },
  {
    key: "complex_grammar",
    label: "Complex grammar",
    chipClass:
      "border-[#7C8BA1] bg-[#7C8BA1]/18 text-[var(--blue-ink)]",
    highlightClass:
      "bg-[#7C8BA1]/18 underline decoration-wavy decoration-[#6C84A3] decoration-1 underline-offset-4 px-1 rounded-xs",
  },
  {
    key: "example",
    label: "Supporting examples",
    chipClass:
      "border-[var(--warm-gray)] bg-[var(--surface-cream)] text-[var(--text-charcoal)]",
    highlightClass:
      "bg-[var(--surface-cream)] border-b-2 border-dotted border-[var(--warm-gray)] px-1 rounded-xs",
  },
];
