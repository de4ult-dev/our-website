import { cache } from "react";
import { defaultContact, defaultProjects, defaultTeam, type ContactInfo, type Project, type TeamMember } from "@/content/projects";

export type SiteContent = { projects: Project[]; team: TeamMember[]; contact: ContactInfo };

// The server reaches the API on this address. In Docker it's the internal one (http://api:4000).
const API = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

/**
 * Projects, team and contact info edited in the admin dashboard.
 * Pages refresh when the admin saves (see app/api/revalidate) and at least every 5 minutes.
 * If the API can't be reached, the built-in defaults are used so the site never breaks.
 */
export const getContent = cache(async (): Promise<SiteContent> => {
  try {
    const res = await fetch(`${API}/api/content`, { next: { revalidate: 300, tags: ["content"] }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    if (!Array.isArray(data.projects) || !Array.isArray(data.team) || !data.contact) throw new Error("bad content");
    return { projects: data.projects, team: data.team, contact: { ...defaultContact, ...data.contact } };
  } catch {
    return { projects: defaultProjects, team: defaultTeam, contact: defaultContact };
  }
});
