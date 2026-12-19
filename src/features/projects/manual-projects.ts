/// <reference types="vite/client" />
import gathinReadme from "@/features/projects/content/gathin.md?raw";
import huddinReadme from "@/features/projects/content/huddin.md?raw";
import kabooomReadme from "@/features/projects/content/kabooom.md?raw";

export interface ManualProject {
  name: string;
  description: string;
  live: string;
  language: string;
  tags: string[];
  readme: string;
  contribution?: { role: string; summary: string };
}

export const manualProjects: ManualProject[] = [
  {
    name: "KaBooom",
    description:
      "Live multiplayer quiz platform: a host runs a quiz on a shared screen while players join from their phones with a room PIN.",
    live: "https://kabooom.live/",
    language: "TypeScript",
    tags: ["NestJS", "React", "Socket.IO", "PostgreSQL", "Redis"],
    readme: kabooomReadme,
    contribution: {
      role: "founding engineer",
      summary:
        "Live multiplayer quiz platform: host on a big screen, players join from phones with a PIN. I own the backend and frontend architecture.",
    },
  },
  {
    name: "Gathin",
    description:
      "Event and community management platform built at Lodos; event and community pages, ticketing and payments, and a full organizer panel.",
    live: "https://gathin.com",
    language: "TypeScript",
    tags: ["Next.js", "React", "SSR"],
    readme: gathinReadme,
  },
  {
    name: "Huddin",
    description:
      "Discord-style community platform for the Lodos ecosystem; channels, DMs, and voice/video rooms.",
    live: "https://huddin.com",
    language: "TypeScript",
    tags: ["Next.js", "LiveKit", "Socket.IO"],
    readme: huddinReadme,
  },
];

export function findManualProject(slug: string): ManualProject | undefined {
  const wanted = slug.toLowerCase();
  return manualProjects.find((project) => project.name.toLowerCase() === wanted);
}
