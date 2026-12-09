import type {
  ActivityEvent,
  ConstellationCluster,
} from "../types/studio";

export interface ClusterConfig {
  id: ConstellationCluster;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  glowColor: string;
  anchorX: number; // within 1000x620 viewBox
  anchorY: number;
}

export const CONSTELLATION_CLUSTERS: ClusterConfig[] = [
  {
    id: "task_response",
    label: "Task Response",
    shortLabel: "Task",
    description: "Full prompt coverage, clear stance, and developed ideas.",
    color: "#A8B6A0",
    glowColor: "rgba(168, 182, 160, 0.28)",
    anchorX: 205,
    anchorY: 175,
  },
  {
    id: "coherence",
    label: "Coherence",
    shortLabel: "Coherence",
    description: "Paragraph architecture, topic anchors, and logical bridges.",
    color: "#8CB2CC",
    glowColor: "rgba(140, 178, 204, 0.28)",
    anchorX: 500,
    anchorY: 140,
  },
  {
    id: "vocabulary",
    label: "Vocabulary",
    shortLabel: "Lexical",
    description: "Collocations, register control, and spaced repetition recall.",
    color: "#D3B279",
    glowColor: "rgba(211, 178, 121, 0.30)",
    anchorX: 795,
    anchorY: 185,
  },
  {
    id: "grammar",
    label: "Grammar",
    shortLabel: "Grammar",
    description: "Clause variety, punctuation poise, and accurate structures.",
    color: "#86A8C0",
    glowColor: "rgba(134, 168, 192, 0.28)",
    anchorX: 215,
    anchorY: 445,
  },
  {
    id: "writing_speed",
    label: "Writing Speed",
    shortLabel: "Speed",
    description: "Timed essay sprints and 60-second opening hooks.",
    color: "#D9A25B",
    glowColor: "rgba(217, 162, 91, 0.30)",
    anchorX: 500,
    anchorY: 475,
  },
  {
    id: "consistency",
    label: "Consistency",
    shortLabel: "Consistency",
    description: "Steady daily study plan items and reflective studio visits.",
    color: "#9AB8A2",
    glowColor: "rgba(154, 184, 162, 0.28)",
    anchorX: 785,
    anchorY: 435,
  },
];

export const CLUSTER_MAP: Record<ConstellationCluster, ClusterConfig> = {
  task_response: CONSTELLATION_CLUSTERS[0]!,
  coherence: CONSTELLATION_CLUSTERS[1]!,
  vocabulary: CONSTELLATION_CLUSTERS[2]!,
  grammar: CONSTELLATION_CLUSTERS[3]!,
  writing_speed: CONSTELLATION_CLUSTERS[4]!,
  consistency: CONSTELLATION_CLUSTERS[5]!,
};

export function mapEventToConstellationCluster(
  event: ActivityEvent,
): ConstellationCluster {
  if (event.cluster && event.cluster in CLUSTER_MAP) {
    return event.cluster;
  }

  if (
    event.type === "essay_submitted" ||
    event.type === "practice_started"
  ) {
    return "writing_speed";
  }

  if (
    event.type === "study_task_completed" ||
    event.type === "page_visited"
  ) {
    return "consistency";
  }

  if (event.type === "challenge_completed") {
    if (event.result.toLowerCase().includes("hook")) {
      return "writing_speed";
    }
  }

  if (event.skill === "grammar") return "grammar";
  if (event.skill === "lexical") return "vocabulary";
  if (event.skill === "coherence") return "coherence";
  if (event.skill === "task_response") return "task_response";

  if (
    event.type === "essay_evaluated" ||
    event.type === "rewrite_completed" ||
    event.type === "sentence_transformed" ||
    event.type === "transformation_explored"
  ) {
    return "task_response";
  }

  return "consistency";
}

export function getEventStudioLink(event: ActivityEvent): {
  route: string;
  label: string;
} {
  if (event.route) {
    return { route: event.route, label: "Open studio activity" };
  }
  switch (event.type) {
    case "essay_submitted":
    case "practice_started":
      return { route: "/arena", label: "View in The Arena" };
    case "anatomy_activity_completed":
      return { route: "/anatomy-lab", label: "Open Anatomy Lab" };
    case "note_saved":
    case "vocab_reviewed":
    case "lexical_activity_completed":
      return { route: "/lexical-alchemist", label: "Open Lexical Alchemist" };
    case "essay_evaluated":
    case "rewrite_completed":
      return { route: "/examiners-mind", label: "Open Examiner's Mind" };
    case "challenge_completed":
      return { route: "/wall-of-wins", label: "Open Wall of Wins" };
    case "study_task_completed":
      return { route: "/constellation?tab=plan", label: "View Study Plan" };
    case "sentence_transformed":
    case "transformation_explored":
    default:
      return { route: "/", label: "Open Studio Home" };
  }
}

export function formatActivityTypeLabel(type: ActivityEvent["type"]): string {
  switch (type) {
    case "essay_submitted":
      return "Essay Completed";
    case "practice_started":
      return "Timed Session";
    case "anatomy_activity_completed":
      return "Essay Dissection";
    case "note_saved":
      return "Notebook Entry";
    case "vocab_reviewed":
      return "Spaced Recall";
    case "lexical_activity_completed":
      return "Lexical Craft";
    case "essay_evaluated":
      return "Examiner Review";
    case "rewrite_completed":
      return "Rewrite Practice";
    case "challenge_completed":
      return "Daily Challenge";
    case "study_task_completed":
      return "Study Plan Task";
    case "sentence_transformed":
      return "Sentence Polish";
    case "transformation_explored":
      return "Band Shift Study";
    case "page_visited":
    default:
      return "Studio Check-in";
  }
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface ConstellationStar {
  id: string;
  event: ActivityEvent;
  cluster: ConstellationCluster;
  clusterLabel: string;
  typeLabel: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  glowColor: string;
  twinkleDelaySec: number;
  link: { route: string; label: string };
}

export interface ConstellationEdge {
  id: string;
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  sameCluster: boolean;
}

export function buildConstellationStars(
  activityLog: ActivityEvent[],
  clusterFilter: ConstellationCluster | "all" = "all",
): ConstellationStar[] {
  if (activityLog.length === 0) {
    return [];
  }

  // Sort chronologically (oldest first so star index stays stable as new events arrive)
  const sorted = [...activityLog].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const clusterCounts: Record<ConstellationCluster, number> = {
    task_response: 0,
    coherence: 0,
    vocabulary: 0,
    grammar: 0,
    writing_speed: 0,
    consistency: 0,
  };

  const stars: ConstellationStar[] = [];

  for (const event of sorted) {
    const cluster = mapEventToConstellationCluster(event);
    if (clusterFilter !== "all" && cluster !== clusterFilter) {
      continue;
    }

    const config = CLUSTER_MAP[cluster];
    const indexInCluster = clusterCounts[cluster];
    clusterCounts[cluster] += 1;

    const h = hashString(event.id);
    const angleOffset = ((h % 360) * Math.PI) / 180;
    const goldenAngle = indexInCluster * 2.399963229728653 + angleOffset * 0.18;
    const ringRadius =
      indexInCluster === 0
        ? 6 + (h % 8)
        : Math.min(96, 24 + Math.sqrt(indexInCluster) * 23);

    const rawX = config.anchorX + Math.cos(goldenAngle) * ringRadius * 1.15;
    const rawY = config.anchorY + Math.sin(goldenAngle) * ringRadius * 0.85;

    const x = Math.max(46, Math.min(954, Number(rawX.toFixed(1))));
    const y = Math.max(54, Math.min(568, Number(rawY.toFixed(1))));

    const isMilestoneEvent =
      event.type === "essay_submitted" ||
      event.type === "essay_evaluated" ||
      event.type === "challenge_completed";

    stars.push({
      id: event.id,
      event,
      cluster,
      clusterLabel: config.label,
      typeLabel: formatActivityTypeLabel(event.type),
      x,
      y,
      radius: isMilestoneEvent ? 5.6 : 4.1,
      color: config.color,
      glowColor: config.glowColor,
      twinkleDelaySec: Number(((h % 30) / 10).toFixed(1)),
      link: getEventStudioLink(event),
    });
  }

  return stars;
}

export function buildConstellationEdges(
  stars: ConstellationStar[],
): ConstellationEdge[] {
  if (stars.length < 2) {
    return [];
  }

  const edges: ConstellationEdge[] = [];
  const lastInCluster = new Map<ConstellationCluster, ConstellationStar>();

  for (let i = 0; i < stars.length; i += 1) {
    const star = stars[i]!;
    const prevSame = lastInCluster.get(star.cluster);
    if (prevSame) {
      edges.push({
        id: `edge-${prevSame.id}-${star.id}`,
        fromId: prevSame.id,
        toId: star.id,
        x1: prevSame.x,
        y1: prevSame.y,
        x2: star.x,
        y2: star.y,
        sameCluster: true,
      });
    } else if (i > 0) {
      // Connect first star of a new cluster softly to the immediately preceding star
      const prevAny = stars[i - 1]!;
      edges.push({
        id: `bridge-${prevAny.id}-${star.id}`,
        fromId: prevAny.id,
        toId: star.id,
        x1: prevAny.x,
        y1: prevAny.y,
        x2: star.x,
        y2: star.y,
        sameCluster: false,
      });
    }
    lastInCluster.set(star.cluster, star);
  }

  return edges;
}
