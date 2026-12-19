import type { ReactNode, SVGProps } from "react";
import type { Platform } from "@/lib/campaigns";

type P = SVGProps<SVGSVGElement>;

export const HomeIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path d="M9.13 2.3a2 2 0 0 0-2.26 0l-4 2.75A2 2 0 0 0 2 6.7V12a2 2 0 0 0 2 2h1.67c.37 0 .66-.3.66-.67V11a1.67 1.67 0 1 1 3.34 0v2.33c0 .37.3.67.66.67H12a2 2 0 0 0 2-2V6.7a2 2 0 0 0-.87-1.65z" /></svg>
);
export const MegaphoneIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path d="M12.67 3.82v7.36a1.33 1.33 0 0 1-1.74 1.27L8 11.52v.15a2.33 2.33 0 0 1-4.66 0v-.89l-.94-.3A1.33 1.33 0 0 1 1.5 9.2V6.8c0-.58.37-1.1.93-1.27l8.5-2.98a1.33 1.33 0 0 1 1.74 1.27zM4.67 11.2v.47a1 1 0 0 0 2 0v-.58zM14 6.5a1.5 1.5 0 0 1 0 3z" /></svg>
);
export const CompassIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path fillRule="evenodd" d="M12.66 1.69a1.33 1.33 0 0 1 1.65 1.65l-2.13 7.46a2 2 0 0 1-1.38 1.38l-7.46 2.13a1.33 1.33 0 0 1-1.65-1.65l2.13-7.46A2 2 0 0 1 5.2 3.82zM6.33 8a1.67 1.67 0 1 1 3.34 0 1.67 1.67 0 0 1-3.34 0" clipRule="evenodd" /></svg>
);
export const ChartIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path d="M14.48 9.58a6.67 6.67 0 0 0-5.81-8.22v6.17z" /><path d="m14.03 10.84-6.25-2.21A.67.67 0 0 1 7.33 8V1.37a6.67 6.67 0 1 0 6.7 9.47" /></svg>
);
export const FilmIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path fillRule="evenodd" d="M2 3.33C2 2.6 2.6 2 3.33 2h9.34C13.4 2 14 2.6 14 3.33v9.34c0 .73-.6 1.33-1.33 1.33H3.33C2.6 14 2 13.4 2 12.67zM3.33 3.33v1.34h1.34V3.33zm8 0v1.34h1.34V3.33zM3.33 6v1.33h1.34V6zm8 0v1.33h1.34V6zM3.33 8.67V10h1.34V8.67zm8 0V10h1.34V8.67zm-8 2.66v1.34h1.34v-1.34zm8 0v1.34h1.34v-1.34zM6 4v8h4V4z" clipRule="evenodd" /></svg>
);
export const PencilIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path d="M12.17 7.78 6.77 13.18a2 2 0 0 1-1.06.55l-3.26.59a.67.67 0 0 1-.78-.78l.6-3.26a2 2 0 0 1 .55-1.05l5.4-5.4zM9.7 2.36a2.79 2.79 0 0 1 3.94 3.94l-.53.53-3.94-3.94z" /></svg>
);
export const BagIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path d="M2.57 12.69c-.37-.56-.57-1.24-.57-2.02.3-2.1 1.68-3.66 3.17-5.17h5.73c1.39 1.48 2.8 3.05 3.1 5.17 0 .78-.2 1.46-.57 2.02-.37.55-.88.96-1.46 1.25-1.14.57-2.6.73-3.97.73s-2.83-.16-3.97-.73c-.58-.29-1.1-.7-1.46-1.25M10.6 3.42c.28-.75 0-1.61-.77-1.84A6.5 6.5 0 0 0 8 1.33q-.98 0-1.83.25c-.77.23-1.05 1.09-.77 1.84l.4 1.07h4.4z" /></svg>
);
export const BanknoteIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path fillRule="evenodd" d="M1 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2zm7 1.33a1.67 1.67 0 1 0 0 3.34 1.67 1.67 0 0 0 0-3.34" clipRule="evenodd" /></svg>
);
export const GearIcon = (p: P) => (
  <svg viewBox="1.8 1.8 20.4 20.4" fill="currentColor" {...p}><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2" /></svg>
);
export const HelpIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path fillRule="evenodd" d="M8 1.33a6.67 6.67 0 1 0 0 13.34A6.67 6.67 0 0 0 8 1.33M8 6a.67.67 0 0 0-.59.35.67.67 0 1 1-1.17-.64A2 2 0 0 1 8 4.67c1.01 0 1.71.67 1.91 1.46.2.79-.1 1.71-1.02 2.17a.41.41 0 0 0-.22.37.67.67 0 1 1-1.34 0c0-.66.38-1.27.97-1.56.3-.15.38-.41.32-.65C8.56 6.21 8.35 6 8 6m0 5.33A.67.67 0 1 0 8 10a.67.67 0 0 0 0 1.33" clipRule="evenodd" /></svg>
);
export const PanelIcon = (p: P) => (
  <svg viewBox="0 -960 960 960" fill="currentColor" {...p}><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120zm440-80h120v-560H640zm-80 0v-560H200v560z" /></svg>
);
export const InfoIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m-2 9a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v5a1 1 0 1 1-2 0v-4a1 1 0 0 1-1-1m2-4a1 1 0 1 0 0 2 1 1 0 0 0 0-2" clipRule="evenodd" /></svg>
);
export const ArrowRightIcon = (p: P) => (
  <svg viewBox="0 0 16 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M1 6h14M10 1l5 5-5 5" /></svg>
);
export const VerifiedIcon = (p: P) => (
  <svg viewBox="0 0 24 24" {...p}><path fill="var(--accent-500)" d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z" /><path d="M8 12.3l2.6 2.6L16.2 9.3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const PeopleIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" {...p}><path d="M6 7.33A2.67 2.67 0 1 0 6 2a2.67 2.67 0 0 0 0 5.33M11 7.33a2 2 0 1 0 0-4 2 2 0 0 0 0 4M1.33 12.67C1.33 10.46 3.42 8.67 6 8.67s4.67 1.79 4.67 4v.66c0 .37-.3.67-.67.67H2c-.37 0-.67-.3-.67-.67zM11.83 14H14c.37 0 .67-.3.67-.67v-.4c0-1.73-1.37-3.13-3.17-3.5.63.75 1 1.7 1 2.75v.49q0 .7-.67 1.33" /></svg>
);
export const BoltIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M13.6 1.7c.5-.6 1.4-.1 1.25.65L13.4 9.5h5.85c.65 0 1 .75.6 1.25l-8.45 11.55c-.45.6-1.4.15-1.25-.6L11.6 14.5H5.75c-.65 0-1-.75-.6-1.25z" /></svg>
);
export const FlameIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path fillRule="evenodd" d="M11.16 2.88c.58-.84 1.76-1.14 2.67-.51.95.66 2.6 1.92 4.01 3.7C19.26 7.84 20.5 10.2 20.5 13c0 5-3.75 9-8.5 9s-8.5-4-8.5-9c0-2.04.87-4.64 2.58-6.71.75-.91 2.03-.86 2.79-.13zM12 20c1.45 0 2.63-1.34 2.63-3 0-1.78-1.38-3.08-2.14-3.66a.8.8 0 0 0-.97 0c-.76.58-2.14 1.88-2.14 3.66 0 1.66 1.18 3 2.63 3" clipRule="evenodd" /></svg>
);
export const GlobeIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" {...p}><circle cx="8" cy="8" r="6.3" /><path d="M1.7 8h12.6M8 1.7c1.8 2 1.8 10.6 0 12.6M8 1.7c-1.8 2-1.8 10.6 0 12.6" /></svg>
);
export const StackIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M3.57 13l-.41.2a1.6 1.6 0 0 0 0 3.6l7.97 3.89c.55.27 1.2.27 1.75 0l7.97-3.89a1.6 1.6 0 0 0 0-3.6l-.42-.2-7.55 3.69c-.55.27-1.2.27-1.75 0z" /><path d="M12.88 3.32a2 2 0 0 0-1.75 0L3.15 7.2a2 2 0 0 0 0 3.6l7.98 3.89c.55.27 1.2.27 1.75 0l7.97-3.89a2 2 0 0 0 0-3.6z" /></svg>
);

const platformPaths: Record<Platform, { label: string; viewBox: string; d: string }> = {
  tiktok: { label: "TikTok", viewBox: "0 0 24 24", d: "M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .58.05.85.13V9.4a6.34 6.34 0 0 0-5.4 10.86 6.34 6.34 0 0 0 10.86-4.43V8.73a8.27 8.27 0 0 0 4.85 1.56V6.83a4.8 4.8 0 0 1-1.05-.14" },
  instagram: { label: "Instagram", viewBox: "0 0 24 24", d: "M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.9 5.9 0 0 0-2.13 1.38A5.9 5.9 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0m0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8m6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88" },
  youtube: { label: "YouTube", viewBox: "0 0 24 24", d: "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81M9.55 15.57V8.43L15.82 12z" },
  x: { label: "X", viewBox: "0 0 24 24", d: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" },
  facebook: { label: "Facebook", viewBox: "0 0 24 24", d: "M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.03 24 18.06 24 12.07" },
};

export function PlatformIcon({ platform, ...p }: P & { platform: Platform }) {
  const { label, viewBox, d } = platformPaths[platform];
  return (
    <svg viewBox={viewBox} fill="currentColor" aria-label={label} role="img" {...p}>
      <path d={d} />
    </svg>
  );
}

const S = (p: P, children: ReactNode, vb = "0 0 24 24") => (
  <svg viewBox={vb} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...p}>
    {children}
  </svg>
);
export const EyeIcon = (p: P) => S(p, <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12" /><circle cx="12" cy="12" r="3" /></>);
export const CheckCircleIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path fillRule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m4.3 7.7a1 1 0 0 0-1.6-1.2l-3.6 4.6-1.4-1.4a1 1 0 1 0-1.4 1.4l2.2 2.2a1 1 0 0 0 1.5-.1z" clipRule="evenodd" />
  </svg>
);
export const LinkIcon = (p: P) => S(p, <><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>);
export const UploadIcon = (p: P) => S(p, <><path d="M12 15V3m0 0-4 4m4-4 4 4" /><path d="M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" /></>);
export const WalletIcon = (p: P) => S(p, <><rect x="3" y="6" width="18" height="14" rx="3" /><path d="M3 10h18M16 15h1" /><path d="M6 6V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" /></>);
export const CalendarIcon = (p: P) => S(p, <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 11h18" /></>);
export const ChevronDownIcon = (p: P) => S(p, <path d="m5 9 7 7 7-7" />);
export const DotsIcon = (p: P) => (
  <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden {...p}>
    <circle cx="8" cy="3" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="8" cy="13" r="1.25" />
  </svg>
);
export const ShieldIcon = (p: P) => S(p, <><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z" /><path d="m9 12 2 2 4-4" /></>);
export const BellIcon = (p: P) => S(p, <><path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 6 2 7H4c.5-1 2-3 2-7Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>);
export const FlagIcon = (p: P) => S(p, <><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" /></>);
export const SearchIcon = (p: P) => S(p, <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.5-4.5" /></>);
export const LockIcon = (p: P) => S(p, <><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>);
export const ImagesIcon = (p: P) => S(p, <><rect x="3" y="5" width="15" height="13" rx="2.5" /><path d="m3 15 4-4 4 4 2-2 5 5" /><path d="M7 2.5h11.5A2.5 2.5 0 0 1 21 5v10" /></>);
export const ChatIcon = (p: P) => S(p, <><path d="M15 10H9M12 14H9M3 20h13a5 5 0 0 0 5-5V9a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5z" /></>);
export const LineChartIcon = (p: P) => S(p, <><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 6-6" /></>);
export const GamepadIcon = (p: P) => S(p, <><rect x="2.5" y="7" width="19" height="11" rx="5.5" /><path d="M7.5 10.5v4M5.5 12.5h4M15.5 12h.01M18 13.5h.01" /></>);

export function TelegramIcon(p: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
      <path d="M21.9 4.6 18.7 19.7c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13.4l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.5 3.2c.9-.3 1.6.2 1.4 1.4Z" />
    </svg>
  );
}

export const PlusIcon = (p: P) => S(p, <path d="M12 5v14M5 12h14" />);
export const XIcon = (p: P) => S(p, <path d="M6 6l12 12M18 6 6 18" />);
export const CheckIcon = (p: P) => S(p, <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const PauseIcon = (p: P) => S(p, <path d="M9 5v14M15 5v14" />);
export const PlayIcon = (p: P) => S(p, <path d="M7 5.5v13a1 1 0 0 0 1.5.86l10.7-6.5a1 1 0 0 0 0-1.72L8.5 4.64A1 1 0 0 0 7 5.5Z" />);
export const DownloadIcon = (p: P) => S(p, <><path d="M12 3v12m0 0-4-4m4 4 4-4" /><path d="M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3" /></>);
export const InboxIcon = (p: P) => S(p, <><path d="M3 13h5l1.5 3h5L16 13h5" /><path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z" /></>);
export const BuildingIcon = (p: P) => S(p, <><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20" /><path d="M8 7h4M8 11h4M8 15h4" /></>);
export const SwitchIcon = (p: P) => S(p, <><path d="M16 3l4 4-4 4M20 7H4" /><path d="M8 21l-4-4 4-4M4 17h16" /></>);
