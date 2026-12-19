import type { Platform } from "@/lib/campaigns";

/**
 * Works out which platform a post link belongs to and returns a clean copy of it
 * (no tracking parameters), so the same post can't be submitted twice with different links.
 */
export function parseClipUrl(raw: string): { platform: Platform; url: string } | null {
  let u: URL;
  try {
    u = new URL(raw.trim().startsWith("http") ? raw.trim() : `https://${raw.trim()}`);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.replace(/^(www\.|m\.|mobile\.)/, "").toLowerCase();
  const path = u.pathname.replace(/\/+$/, "");
  const clean = (p: string, keep: string[] = []) => {
    const out = new URL(`https://${host}${p}`);
    keep.forEach((k) => { const v = u.searchParams.get(k); if (v) out.searchParams.set(k, v); });
    return out.toString();
  };

  if (host === "tiktok.com" && /^\/@[\w.-]+\/(video|photo)\/\d+$/.test(path)) return { platform: "tiktok", url: clean(path) };
  if ((host === "vm.tiktok.com" || host === "vt.tiktok.com") && /^\/\w+$/.test(path)) return { platform: "tiktok", url: clean(path) };
  if (host === "instagram.com" && /^\/(reel|reels|p)\/[\w-]+$/.test(path)) return { platform: "instagram", url: clean(path.replace("/reels/", "/reel/")) };
  if (host === "youtube.com" && /^\/shorts\/[\w-]{6,}$/.test(path)) return { platform: "youtube", url: clean(path) };
  if (host === "youtube.com" && path === "/watch" && u.searchParams.get("v")) return { platform: "youtube", url: clean(path, ["v"]) };
  if (host === "youtu.be" && /^\/[\w-]{6,}$/.test(path)) return { platform: "youtube", url: `https://youtube.com/watch?v=${path.slice(1)}` };
  if ((host === "x.com" || host === "twitter.com") && /^\/\w+\/status\/\d+$/.test(path)) return { platform: "x", url: `https://x.com${path}` };
  if (host === "facebook.com" && /^\/(reel\/\d+|watch|[\w.]+\/videos\/\d+|share\/(r|v)\/\w+)$/.test(path)) return { platform: "facebook", url: clean(path, ["v"]) };
  if (host === "fb.watch" && /^\/\w+$/.test(path)) return { platform: "facebook", url: clean(path) };
  return null;
}
