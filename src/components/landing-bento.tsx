const card = "relative min-h-[339px] overflow-hidden rounded-[20px] bg-fg/[0.04]";
const h3 = "text-[26px] font-semibold tracking-[-0.02em] md:text-[32px]";
const sub = "mt-[10px] text-[16px] leading-[1.25] tracking-[-0.01em] text-page-text/50 md:text-[20px]";

function Fade() {
  return <div className="pointer-events-none absolute -bottom-[60px] left-1/2 h-[140px] w-[150%] -translate-x-1/2 bg-page-bg blur-[36px]" />;
}

function ReviewCard() {
  return (
    <div className={`${card} md:col-span-1`}>
      <div className="px-8 pt-8">
        <h3 className={h3}>Review</h3>
        <p className={sub}>Leave timed feedback and approve clips in seconds.</p>
      </div>
      <div className="absolute left-[15px] right-[15px] top-[150px] md:top-[170px]">
        <div className="flex flex-col gap-2 rounded-[16px] border border-fg/[0.06] bg-card-bg p-3 shadow-sm">
          <div className="relative size-16 rounded-[10px] bg-[linear-gradient(160deg,#A855F7,#5B21B6)]">
            <span className="absolute -right-[5px] -top-[5px] grid size-5 place-items-center rounded-full bg-fg/10 text-[10px]">✕</span>
          </div>
          <p className="py-1 text-[14px] leading-tight">
            Clean edit, approving now. Your payout is on its way.
            <span className="ml-px inline-block h-[14px] w-px translate-y-[2px] animate-pulse rounded-full bg-accent-400" />
          </p>
          <div className="flex items-center justify-between">
            <span className="grid size-8 place-items-center rounded-full bg-fg/[0.06] text-sm">📎</span>
            <span className="flex h-8 items-center rounded-full bg-inverse px-3 text-[12px] font-medium text-inverse-text">Note at 00:21</span>
          </div>
        </div>
      </div>
      <Fade />
    </div>
  );
}

function Tile({ name, desc, children }: { name: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[220px] flex-col overflow-hidden rounded-[16px] border border-fg/[0.06] bg-card-bg">
      <div className="p-3.5">
        <p className="text-[15px] font-semibold">{name}</p>
        <p className="text-[12px] text-page-text-muted">{desc}</p>
      </div>
      <div className="mt-auto px-3.5 pb-3.5">{children}</div>
    </div>
  );
}

const DAYS = [...[26, 27, 28, 29, 30, 31].map((d) => ({ d, muted: true })), ...Array.from({ length: 29 }, (_, i) => ({ d: i + 1, muted: false }))];

function FlexibleCard() {
  return (
    <div className={`${card} md:col-span-2`}>
      <div className="px-8 pt-8">
        <h3 className={h3}>Flexible</h3>
        <p className={`${sub} max-w-[520px]`}>Run per-view, retainer, per-post or pool campaigns, open to everyone, by application, or private.</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2.5 px-4 pb-4 lg:grid-cols-4">
        <Tile name="Per 1K views" desc="Paid on every 1,000 views">
          <div className="mb-1 flex gap-1 text-[9px]">
            <span className="rounded-full bg-fg/10 px-1.5 py-0.5">Views</span>
            <span className="px-1.5 py-0.5 text-page-text-muted">Clips</span>
          </div>
          <p className="text-[9px] text-page-text-muted">Total views</p>
          <p className="text-base font-bold leading-none">1.2M <span className="text-[9px] font-medium text-accent-400">+18.3%</span></p>
          <svg viewBox="0 0 120 40" className="mt-1 w-full" fill="none">
            <path d="M0 32 L18 28 L30 30 L45 22 L58 25 L72 15 L86 19 L100 9 L120 5" stroke="#A855F7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Tile>
        <Tile name="Retainer" desc="Fixed amount each month">
          <p className="mb-1 text-center text-[9px] font-semibold">‹ November 2026 ›</p>
          <div className="grid grid-cols-7 gap-px text-center text-[8px]">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="text-page-text-muted">{d}</span>)}
            {DAYS.map(({ d, muted }, i) => (
              <span key={i} className={`rounded-sm py-px ${muted ? "opacity-25" : ""} ${!muted && d === 20 ? "bg-money font-bold text-white" : ""}`}>{d}</span>
            ))}
          </div>
        </Tile>
        <Tile name="Per post" desc="Flat fee for each video">
          <div className="flex items-end justify-center gap-1.5 pt-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`relative aspect-[9/16] w-[30%] rounded-md bg-[linear-gradient(160deg,#A855F7,#5B21B6)] ${i === 1 ? "-translate-y-2" : "opacity-70"}`}>
                <span className="absolute inset-x-1 bottom-1 rounded bg-black/40 text-center text-[8px] font-bold text-white">₦25K</span>
              </div>
            ))}
          </div>
        </Tile>
        <Tile name="Pool" desc="Budget split by views">
          <div className="flex items-baseline justify-between text-[10px]">
            <span className="text-page-text-muted">Pool</span>
            <strong className="text-[13px] text-money">₦2,000,000</strong>
          </div>
          <div className="my-1.5 flex h-1.5 gap-0.5 overflow-hidden rounded-full">
            <span className="w-1/2 bg-accent" /><span className="w-[30%] bg-accent-400" /><span className="w-[15%] bg-accent-700" /><span className="flex-1 bg-fg/10" />
          </div>
          {[["50%", "₦1,000,000"], ["30%", "₦600,000"], ["15%", "₦300,000"]].map(([p, v], i) => (
            <div key={p} className="flex items-center justify-between py-0.5 text-[9px]">
              <span className="flex items-center gap-1"><span className="size-2.5 rounded-full" style={{ background: `hsl(${270 + i * 20} 70% 60%)` }} />{p}</span>
              <span className="text-money">{v}</span>
            </div>
          ))}
        </Tile>
      </div>
    </div>
  );
}

const CHECKS: [string, string][] = [["Fraud score", "#A855F7"], ["Verified views", "#A855F7"], ["Audience location", "#ef4444"], ["Creator trust", "#9ca3af"]];

function ShieldIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" className="size-[12.5px] shrink-0">
      <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="2" />
      <path d="M11.6 16.3L14.7 19.4L20.4 12.9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BotCard() {
  return (
    <div className={`group ${card} flex flex-col md:col-span-2 md:block`}>
      <div className="relative px-8 pt-8 md:absolute md:left-9 md:top-[118px] md:max-w-[326px] md:p-0">
        <h3 className={h3}>Bot detection</h3>
        <p className={sub}>Every view is checked for bot traffic, so you only pay for real people.</p>
      </div>
      <div className="relative mx-auto my-8 flex w-[276px] max-w-[calc(100%-40px)] flex-col items-center md:absolute md:right-9 md:top-11 md:m-0">
        <div className="flex w-full translate-y-1 flex-col items-center drop-shadow-lg transition-transform duration-300 group-hover:translate-y-0 motion-reduce:transition-none">
          <div className="flex w-[252px] max-w-full flex-col gap-3 rounded-[15px] bg-[#2a2433] p-[15px]">
            <div className="flex items-center gap-1.5 border-b border-white/20 pb-[15px] text-white">
              <ShieldIcon /><span className="text-[12.5px] font-medium">Independently bot-checked</span>
            </div>
            <div className="flex flex-col gap-[5px]">
              {CHECKS.map(([k, c]) => (
                <div key={k} className="flex items-center justify-between">
                  <p className="text-[15px] leading-[1.4] text-white">{k}</p>
                  <span className="size-[12.5px] rounded-[2.5px] border-[1.25px] border-white/70" style={{ background: c }} />
                </div>
              ))}
            </div>
          </div>
          <svg viewBox="0 0 27 15.7" className="-mt-0.5 h-4 w-[27px] -scale-y-100"><path d="M10.9 1.3c1.3-1.7 3.9-1.7 5.2 0L27 15.7H0z" fill="#2a2433" /></svg>
        </div>
        <div className="mt-3.5 flex h-[43px] w-full items-center justify-center gap-2 rounded-full border border-fg/10 bg-card-bg px-4 shadow-inner transition-shadow duration-300 group-hover:shadow-md">
          <ShieldIcon /><span className="text-[12.5px] font-medium">Independently bot-checked</span>
        </div>
        <span className="absolute left-[196px] top-[221px] text-[30px] -rotate-[19deg] drop-shadow transition-transform duration-300 group-hover:-translate-x-2 group-hover:-translate-y-1 motion-reduce:transition-none">👆</span>
      </div>
    </div>
  );
}

const ROLES: { r: "Member" | "Admin" | "Moderator"; x: number; y: number; rot: number }[] = [
  { r: "Member", x: -2, y: 220, rot: 0.34 },
  { r: "Member", x: 171, y: 267, rot: 0 },
  { r: "Member", x: 299, y: 264, rot: -0.12 },
  { r: "Admin", x: 32, y: 267, rot: 0.01 },
  { r: "Moderator", x: 6, y: 303, rot: 0 },
  { r: "Member", x: 153, y: 303, rot: 0 },
  { r: "Moderator", x: 266, y: 303, rot: 0 },
];
const ROLE_STYLE = {
  Member: ["bg-fg/[0.07] text-page-text/80", "👤"],
  Admin: ["bg-accent/15 text-accent-400", "👑"],
  Moderator: ["bg-[#EC4899]/12 text-[#EC4899]", "🛡️"],
} as const;

function TeamsCard() {
  return (
    <div className={`${card} md:col-span-1`}>
      <div className="px-8 pt-8">
        <h3 className={h3}>Teams</h3>
        <p className={sub}>Manage several brands with role-based access.</p>
      </div>
      <div className="absolute inset-0">
        {ROLES.map(({ r, x, y, rot }, i) => (
          <div
            key={i}
            className={`absolute left-0 top-0 flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full pl-[9px] pr-3 text-[18px] font-medium tracking-[-0.02em] ${ROLE_STYLE[r][0]}`}
            style={{ transform: `translate(${x}px, ${y}px) rotate(${rot}rad)` }}
          >
            <span className="text-[14px]">{ROLE_STYLE[r][1]}</span>{r}
          </div>
        ))}
      </div>
    </div>
  );
}

export function FeatureBento() {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-3 md:gap-4 lg:gap-5">
      <ReviewCard />
      <FlexibleCard />
      <BotCard />
      <TeamsCard />
    </div>
  );
}
