import type { Platform } from "@/lib/campaigns";

/**
 * Account and onboarding state. Kept in localStorage until Supabase auth is wired up,
 * so the flow survives a refresh and the app can tell creators, brands and both apart.
 */

export type Role = "creator" | "brand" | "both";

export type Account = {
  email: string;
  role?: Role;
  creator?: {
    username: string;
    displayName: string;
    language: string;
    socials: Partial<Record<Platform, string>>;
    bank?: { bank: string; number: string; name: string };
    interests: string[];
  };
  brand?: {
    name: string;
    kind: string;
    category: string;
    website: string;
    rc: string;
    invites: { email: string; role: string }[];
  };
  onboarded?: boolean;
};

export const ACCOUNT_KEY = "account";

export function readAccount(): Account | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

export function saveAccount(a: Account) {
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(a));
  window.dispatchEvent(new Event("accountchange"));
}

export const hasBrand = (a: Account | null) => a?.role === "brand" || a?.role === "both";

export const LANGUAGES = ["English", "Nigerian Pidgin", "Yorùbá", "Hausa", "Igbo"];

/** Banks and fintechs most Nigerian creators use. Account name is resolved by the payment provider in production. */
export const BANKS = [
  "Access Bank", "First Bank", "GTBank", "UBA", "Zenith Bank", "Fidelity Bank", "FCMB", "Union Bank",
  "Stanbic IBTC", "Sterling Bank", "Wema Bank", "Kuda", "Moniepoint", "OPay", "PalmPay",
];

export const INTERESTS = ["Music", "Comedy", "Film", "Sports", "Gaming", "Podcasts", "Finance", "Lifestyle", "Food", "Tech", "Fashion", "Faith"];

export const BRAND_KINDS = [
  { value: "brand", label: "Brand or business", hint: "Promote a product, app or service" },
  { value: "music", label: "Artist or music label", hint: "Push a song or a sound" },
  { value: "creator", label: "Streamer or podcaster", hint: "Get your long videos clipped" },
  { value: "agency", label: "Agency", hint: "Run campaigns for clients" },
];

/** Usernames already taken in the mock directory */
export const TAKEN_USERNAMES = ["clipper_ade", "admin", "clipwave", "support"];
