import { campaigns, type Campaign } from "./campaigns";

export type Owner = {
  slug: string;
  name: string;
  verified: boolean;
  hue: number;
  about: string;
  telegram: { name: string; members: number };
  website?: string;
  since: string;
  spent: number;
  views: number;
  creators: number;
  lastChange: string;
  campaigns: Campaign[];
};

export const ownerSlug = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function build(): Owner[] {
  const map = new Map<string, Campaign[]>();
  for (const c of campaigns) map.set(c.owner.name, [...(map.get(c.owner.name) ?? []), c]);
  return [...map.entries()].map(([name, list], i) => {
    const o = list[0].owner;
    const spent = list.reduce((s, c) => s + c.paid, 0);
    return {
      slug: ownerSlug(name),
      name,
      verified: o.verified,
      hue: o.hue,
      about: `${name} runs clipping campaigns on Clipwave to reach Nigerian audiences on TikTok, Instagram and YouTube. Creators are paid in naira for real, verified views.`,
      telegram: { name: `${name} Clippers`, members: 800 + ((o.hue * 37) % 4200) },
      website: o.verified ? `${ownerSlug(name).replace(/-/g, "")}.ng` : undefined,
      since: `${MONTHS[(i * 5) % 12]} ${2025 + (i % 2)}`,
      spent,
      views: Math.round((spent / 1500) * 1000),
      creators: list.reduce((s, c) => s + c.creators, 0),
      lastChange: `${2 + i * 3} days ago`,
      campaigns: list,
    };
  });
}

export const owners = build();
export const getOwner = (slug: string) => owners.find((o) => o.slug === slug);
