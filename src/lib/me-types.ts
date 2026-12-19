export type MyProfile = {
  id: string;
  username: string | null;
  display_name: string | null;
  account_type: "creator" | "brand" | "both" | null;
  role: "clipper" | "brand" | "admin";
  language: string | null;
  bio: string | null;
  avatar_url: string | null;
  show_on_leaderboards: boolean;
  claimed_socials: Record<string, string>;
};

export type Me = {
  id: string;
  email: string;
  profile: MyProfile | null;
  /** First brand the user owns, if any */
  brand: { slug: string; name: string } | null;
};

export const PROFILE_COLS = "id, username, display_name, account_type, role, language, bio, avatar_url, show_on_leaderboards, claimed_socials";

/** Short name to show for the user. */
export const nameOf = (me: Me | null) => me?.profile?.display_name || me?.profile?.username || me?.email.split("@")[0] || "";
