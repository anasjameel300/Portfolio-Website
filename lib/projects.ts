export type ProjectCategory = "Mobile" | "Web" | "AI / ML" | "Data";

export interface Project {
  index: string;
  name: string;
  description: string;
  stack: string[];
  category: ProjectCategory;
  year: string;
  href: string;
}

export const PROJECTS: Project[] = [
  {
    index: "01",
    name: "CareerPolished",
    description:
      "A complete AI career suite built to outsmart ATS filters — generative resume builder, real-time ATS scoring, job-description matching, cover letters, and an unfiltered AI roaster.",
    stack: ["Next.js", "AI Agents", "TypeScript"],
    category: "Web",
    year: "2026",
    href: "https://careerpolished.app",
  },
  {
    index: "02",
    name: "NexusCrawl",
    description:
      "Turn any website or PDF into a queryable knowledge base. Scrapes and vectorizes content, then lets you chat with exactly what was extracted.",
    stack: ["Next.js", "TypeScript", "Embeddings"],
    category: "Web",
    year: "2026",
    href: "https://github.com/anasjameel300/NexusCrawl",
  },
  {
    index: "03",
    name: "CalmAi",
    description:
      "A compassionate AI companion for emotional support, anxiety relief, and crisis intervention — built for people in distress who need someone at 3 AM.",
    stack: ["Kotlin", "Android", "LLMs"],
    category: "Mobile",
    year: "2025",
    href: "https://github.com/anasjameel300/CalmAi",
  },
  {
    index: "04",
    name: "EV Charging Energy Predictor",
    description:
      "Machine learning pipeline forecasting EV charging energy consumption, benchmarking Random Forest, XGBoost (99% accuracy) and LSTM on real-world session data.",
    stack: ["Python", "XGBoost", "LSTM"],
    category: "AI / ML",
    year: "2026",
    href: "https://github.com/anasjameel300/EV-Charging-Energy-Predictor",
  },
  {
    index: "05",
    name: "GeoSpatial Pipeline",
    description:
      "High-performance pipeline processing 20GB+ LiDAR point clouds into hydrologically corrected terrain models and vectorized drainage networks.",
    stack: ["Python", "LiDAR", "GIS"],
    category: "Data",
    year: "2026",
    href: "https://github.com/anasjameel300/GeoSpatail-Hackthon",
  },
  {
    index: "06",
    name: "ClearSmoke",
    description:
      "Cross-platform mobile app with a structured codebase and production-ready features — part of a habit of shipping, not just coding.",
    stack: ["Expo", "React Native", "TypeScript"],
    category: "Mobile",
    year: "2026",
    href: "https://github.com/anasjameel300/ClearSmoke",
  },
  {
    index: "07",
    name: "White Heart Café",
    description:
      "A premium digital experience for a café in Jeddah — cinematic parallax, smooth transitions, and a luxurious design system.",
    stack: ["React", "Vite", "Framer Motion"],
    category: "Web",
    year: "2026",
    href: "https://github.com/anasjameel300/White-Heart-Website",
  },
];

export const PROFILE = {
  name: "Anas Jameel",
  location: "Jamshedpur, India",
  timezone: "Asia/Kolkata",
  timezoneLabel: "IST",
  github: "https://github.com/anasjameel300",
  x: "https://x.com/AnasJameel300",
  linkedin: "https://www.linkedin.com/in/anas-jameel-167s",
};
