import type { Stage } from "@/common/constants/stages";
import { Chip, type ChipTone } from "./Chip";

const TONES: Record<Stage, ChipTone> = {
  New: "neutral",
  Contacted: "brand",
  Replied: "danger",
  "In conversation": "brand",
  "Prospect ★": "warning",
  "Cold / Nurture": "neutral",
  Client: "success",
  Lost: "neutral",
};

export const StageChip = ({ stage }: { stage: Stage }) => <Chip tone={TONES[stage]}>{stage}</Chip>;
