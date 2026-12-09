import {
  Award,
  BookOpen,
  Compass,
  FlaskConical,
  Home,
  PenTool,
  Settings,
  ShieldCheck,
  Sparkles,
  Telescope,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavDestination {
  path: string;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  status: "ready" | "upcoming";
}

export const STUDIO_ROUTES: NavDestination[] = [
  {
    path: "/",
    label: "Studio Home",
    subtitle: "Live transformation & overview",
    icon: Home,
    status: "ready",
  },
  {
    path: "/arena",
    label: "The Arena",
    subtitle: "Timed writing simulator",
    icon: PenTool,
    status: "ready",
  },
  {
    path: "/anatomy-lab",
    label: "Anatomy Lab",
    subtitle: "Interactive model essays",
    icon: BookOpen,
    status: "ready",
  },
  {
    path: "/lexical-alchemist",
    label: "Lexical Alchemist",
    subtitle: "Vocabulary & collocations",
    icon: FlaskConical,
    status: "ready",
  },
  {
    path: "/examiners-mind",
    label: "Examiner's Mind",
    subtitle: "AI assessment & feedback",
    icon: Sparkles,
    status: "ready",
  },
  {
    path: "/wall-of-wins",
    label: "Wall of Wins",
    subtitle: "Community & daily challenges",
    icon: Award,
    status: "ready",
  },
  {
    path: "/constellation",
    label: "My Constellation",
    subtitle: "Progress, DNA & study plan",
    icon: Telescope,
    status: "ready",
  },
  {
    path: "/settings",
    label: "Settings",
    subtitle: "Theme, type scale & data",
    icon: Settings,
    status: "ready",
  },
  {
    path: "/privacy",
    label: "Privacy",
    subtitle: "Local data & Gemini usage",
    icon: ShieldCheck,
    status: "ready",
  },
];

export const QUICK_NAV_HOME_ICON = Compass;
