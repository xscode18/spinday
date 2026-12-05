"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReelStage, { stageFx } from "@/components/ReelStage";
import { buzz, chime, setSoundMuted, soundMuted, tap, tick, whoosh } from "@/components/sound";
import Footer from "@/components/Footer";
import { makeClip } from "@/components/clip";
import { supabaseBrowser } from "@/lib/supabase/browser";

/* ---------- types shared with the API ---------- */
interface GuideStep { t: string; min?: string; d?: string; go?: [string, string][]; script?: string }
interface Guide { phases: { when: string; sub: string; steps: GuideStep[] }[]; pricing: [string, string, string][]; pricenote: string; mistakes: string[] }
type Plan = { kind: "full"; guide: Guide } | { kind: "short"; steps: string[]; tools: string[] };
interface Idea { id: string; name: string; plain?: string; how: string; real: string; earn: string; later?: string; laterWhen?: string; cost: string; time: 1 | 2 | 3; diff: string; plan: Plan }
interface Wallet { freeLeft: boolean; credits: number; unlimited?: boolean }
interface Me { signedIn: boolean; email?: string | null; wallet?: Wallet; streak?: number; last?: Idea | null }
type Filters = { time: string; budget: string; kind: string; diff: string };

const TIME_LABEL = ["", "Under 30 min", "1–2 hours", "All day"];
const PACKS = [
  { id: "1", n: 1, price: 1, note: "" },
  { id: "5", n: 5, price: 4, note: "SAVE 20%" },
  { id: "12", n: 12, price: 9, note: "BEST DEAL" },
];
const FILTER_GROUPS: { key: keyof Filters; label: string; opts: [string, string][] }[] = [
  { key: "time", label: "Time", opts: [["1", "Under 30 min"], ["2", "1–2 hrs"], ["3", "All day"]] },
  { key: "budget", label: "Budget", opts: [["0", "$0"], ["20", "≤ $20"]] },
  { key: "kind", label: "Type", opts: [["any", "Any"], ["products", "Digital products"], ["content", "Content"], ["store", "Online store"], ["apps", "Apps & AI"]] },
  { key: "diff", label: "Level", opts: [["any", "Any"], ["Easy", "Easy"], ["Medium", "Medium"]] },
];

const QUESTIONS: Record<keyof Filters, string> = {
  time: "How much time do you have today?",
  budget: "How much can you spend to start?",
  kind: "What kind of business sounds good?",
  diff: "How hard do you want it?",
};
const PICKS_KEY = "sd-filters";
const AFTER_KEY = "sd-after-signin";

/** Degrees between neighbouring words on the reel drum. */
const DRUM_STEP = 40;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const localDay = () => new Date().toLocaleDateString("en-CA");
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

/** The fake video feed in the phone mock: what everyone else is scrolling past. Photo credits in CREDITS.md. */
const CLIPS = [
  { img: "car-street", who: "@dreamgarage", text: "one day…", likes: "48.2K", talk: "912" },
  { img: "chalet", who: "@chalet.life", text: "snowed in. shame.", likes: "103K", talk: "2,140" },
  { img: "car-snow", who: "@snowdrift", text: "winter tyres, allegedly", likes: "211K", talk: "5,077" },
  { img: "jet", who: "@jetlagged", text: "monday commute, apparently", likes: "76.5K", talk: "1,308" },
  { img: "fire", who: "@fireside.pov", text: "still scrolling?", likes: "64.9K", talk: "803" },
];

interface Props { names: string[]; demo: boolean; testSpins: boolean; holiday?: "xmas" | null; paymentsLive: boolean; supabaseUrl: string; supabaseAnonKey: string }

export default function SpinApp({ names, demo, testSpins, holiday, paymentsLive, supabaseUrl, supabaseAnonKey }: Props) {
  const [filters, setFilters] = useState<Filters>({ time: "2", budget: "0", kind: "any", diff: "any" });
  const [me, setMe] = useState<Me | null>(null);
  const [idea, setIdea] = useState<Idea | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [kicker, setKicker] = useState("Today you're going to…");
  const [locked, setLocked] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [modal, setModal] = useState<null | "auth" | "pay" | "sent" | "delete">(null);
  const [authCopy, setAuthCopy] = useState({ title: "Make your account", why: "" });
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [pack, setPack] = useState(PACKS[0]);
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [landKey, setLandKey] = useState(0);
  const [sound, setSound] = useState(true);
  const [nextDrop, setNextDrop] = useState("Next update soon");
  const [clipBusy, setClipBusy] = useState(false);
  const [networkUsed, setNetworkUsed] = useState(false);
  const [saveEmail, setSaveEmail] = useState("");
  const [ask, setAsk] = useState<number | null>(null);

  const reelRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const afterAuth = useRef<null | "spin" | "pay" | "board">(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const reduce = useRef(false);

  const supabase = useMemo(
    () => (supabaseUrl && supabaseAnonKey ? supabaseBrowser(supabaseUrl, supabaseAnonKey) : null),
    [supabaseUrl, supabaseAnonKey],
  );

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  /** Shows a landed idea and restores any progress saved for it today. */
  const showIdea = useCallback((i: Idea) => {
    let saved: { locked: boolean; checked: Record<string, boolean> } | null = null;
    try { saved = JSON.parse(store.get(`sd-plan-${localDay()}-${i.id}`) ?? "null"); } catch { /* ignore */ }
    setLocked(saved?.locked ?? false);
    setChecked(saved?.checked ?? {});
    setIdea(i);
  }, []);

  /* ---------- reel ----------
     A drum: three words sit on a cylinder (one above, one centred, one below) and every flip turns it one step.
     `text` arrives in the centre and `below` comes into view under it. */
  const flipTo = useCallback((text: string, below: string, ms: number, cls?: string) => {
    const reel = reelRef.current;
    if (!reel) return Promise.resolve();
    const pose = (slot: number) => ({ transform: `rotateX(${slot * DRUM_STEP}deg) scale(${slot === 0 ? 1 : 0.62})`, opacity: slot === 0 ? 1 : Math.abs(slot) === 1 ? 0.3 : 0 });
    const make = (t: string, slot: number) => {
      const w = document.createElement("div");
      w.className = "word";
      w.dataset.slot = String(slot);
      const span = document.createElement("span");
      span.textContent = t;
      w.appendChild(span);
      Object.assign(w.style, pose(slot));
      reel.appendChild(w);
      return w;
    };
    const words = Array.from(reel.children) as HTMLElement[];
    let next = words.find((w) => w.dataset.slot === "-1");
    if (next) next.firstElementChild!.textContent = text;
    else next = make(text, -1);
    const all = [...(Array.from(reel.children) as HTMLElement[]), make(below, -2)];
    const animate = !reduce.current && ms >= 1;
    const landedWord = cls === "landed";
    const easing = landedWord ? "cubic-bezier(.2,1.3,.4,1)" : "linear";
    reel.classList.toggle("fast", animate && !landedWord && ms < 120);
    const gone: HTMLElement[] = [];
    for (const w of all) {
      const from = Number(w.dataset.slot), to = from + 1;
      w.dataset.slot = String(to);
      w.className = "word" + (to === 0 && cls ? " " + cls : "");
      if (to === 0) w.removeAttribute("aria-hidden"); else w.setAttribute("aria-hidden", "true");
      Object.assign(w.style, pose(to));
      if (animate) w.animate([pose(from), pose(to)], { duration: ms, easing });
      if (to > 1) gone.push(w);
    }
    if (!animate) { gone.forEach((w) => w.remove()); return Promise.resolve(); }
    return sleep(ms).then(() => gone.forEach((w) => w.remove()));
  }, []);

  const celebrate = useCallback(() => {
    if (reduce.current) return;
    const sc = screenRef.current, reel = reelRef.current?.parentElement;
    if (!sc || !reel) return;
    sc.classList.remove("flash"); void sc.offsetWidth; sc.classList.add("flash");
    const b = document.createElement("div");
    b.className = "burst";
    b.style.top = reel.offsetTop + reel.offsetHeight / 2 + "px";
    sc.appendChild(b);
    for (let i = 0; i < 22; i++) {
      const d = document.createElement("i");
      b.appendChild(d);
      const a = (Math.PI * 2 * i) / 22 + Math.random() * 0.3, r = 140 + Math.random() * 220;
      d.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r * 0.55}px) scale(.3)`, opacity: 0 }], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.1,.7,.3,1)", fill: "forwards" });
    }
    setTimeout(() => b.remove(), 1600);
  }, []);

  /** A random idea name to show dimmed next to the centred word. */
  const ghost = useCallback((not: string) => {
    let t = names[Math.floor(Math.random() * names.length)] ?? "";
    for (let i = 0; i < 6 && t === not; i++) t = names[Math.floor(Math.random() * names.length)];
    return t;
  }, [names]);

  /* ---------- load ---------- */
  const loadMe = useCallback(async () => {
    const r = await fetch("/api/me", { cache: "no-store" });
    const data: Me = await r.json();
    setMe(data);
    return data;
  }, []);

  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reelRef.current && !reelRef.current.children.length) {
      flipTo(names[0] ?? "", names[1] ?? "", 0);
      flipTo("Your next move", names[2] ?? "", 0, "idle");
    }
    (async () => {
      setSound(!soundMuted());
      let saved: Filters | null = null;
      try { saved = JSON.parse(store.get(PICKS_KEY) ?? "null"); } catch { /* ignore */ }
      if (saved && typeof saved === "object") {
        const kinds = FILTER_GROUPS.find((g) => g.key === "kind")!.opts.map((o) => o[0]);
        const clean = { ...saved, kind: kinds.includes(String(saved.kind)) ? saved.kind : "any" };
        setFilters((f) => ({ ...f, ...clean }));
      }
      else if (!location.search) setAsk(0);
      const d = new Date(), n = (8 - d.getDay()) % 7 || 7;
      setNextDrop(`Next update in ${n} day${n > 1 ? "s" : ""}`);
      const params = new URLSearchParams(location.search);
      const paid = params.get("paid");
      if (params.get("signin") === "ok" && store.get(AFTER_KEY) === "board") { store.set(AFTER_KEY, ""); location.replace("/leaderboard"); return; }
      if (params.has("paid") || params.has("canceled") || params.has("signin") || params.has("join")) history.replaceState(null, "", "/");
      if (params.has("join")) {
        setAuthCopy({ title: "Join the leaderboard", why: "Sign in with Google or email to post proof videos and get ranked. No password needed." });
        afterAuth.current = "board";
        store.set(AFTER_KEY, "board");
        setModal("auth");
      }
      if (params.get("signin") === "failed") toast("That sign-in link didn't work. Try again.");
      if (params.get("signin") === "ok") toast("You're in. Your streak and spins are saved to your email.");
      if (params.has("canceled")) toast("Payment canceled. Nothing was charged.");
      if (paid) {
        const r = await fetch("/api/checkout/confirm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session_id: paid }) });
        const j = await r.json().catch(() => ({}));
        if (j.paid) toast(j.monthly ? "You're unlimited. Spin as much as you want." : `Payment done. ${j.spins} spin${j.spins > 1 ? "s" : ""} added.`);
      }
      const data = await loadMe();
      if (data.last && !paid) {
        showIdea(data.last);
        await flipTo(data.last.name, ghost(data.last.name), 0, "landed");
      }
    })();
  }, [flipTo, loadMe, toast, showIdea, names, ghost]);

  /* ---------- filters (remembered in this browser) ---------- */
  const choose = (key: keyof Filters, v: string) => {
    tap();
    setFilters((f) => { const next = { ...f, [key]: v }; store.set(PICKS_KEY, JSON.stringify(next)); return next; });
  };
  const closeAsk = () => { setAsk(null); store.set(PICKS_KEY, JSON.stringify(filters)); };
  const answer = (key: keyof Filters, v: string) => {
    choose(key, v);
    setAsk((a) => (a !== null && a < FILTER_GROUPS.length - 1 ? a + 1 : null));
  };

  /* ---------- plan progress (kept in this browser) ---------- */
  const planKey = idea ? `sd-plan-${localDay()}-${idea.id}` : "";
  const savePlan = (l: boolean, c: Record<string, boolean>) => planKey && store.set(planKey, JSON.stringify({ locked: l, checked: c }));

  const stepKeys = useMemo(() => {
    if (!idea) return [];
    if (idea.plan.kind === "full") return idea.plan.guide.phases.flatMap((p, pi) => p.steps.map((_, si) => `${pi}-${si}`));
    return idea.plan.steps.map((_, i) => `s-${i}`);
  }, [idea]);
  const doneCount = stepKeys.filter((k) => checked[k]).length;

  /* ---------- actions ---------- */
  const openAuth = (title: string, why: string, after: null | "spin" | "pay" | "board" = null) => {
    setAuthCopy({ title, why });
    afterAuth.current = after;
    // Email links and Google come back on a fresh page load, so remember where to go next.
    if (after === "board") store.set(AFTER_KEY, "board");
    setModal("auth");
  };

  const spin = useCallback(async () => {
    if (spinning || !me) return;
    if (me.wallet && !me.wallet.unlimited && !me.wallet.freeLeft && me.wallet.credits < 1) { setModal("pay"); return; }

    // Whatever goes wrong below (no signal, a browser quirk), the button must never be left stuck.
    const stop = () => {
      stageFx.energy = 0;
      document.documentElement.classList.remove("spinning");
      setSpinning(false);
      setKicker("Today you're going to…");
    };
    setSpinning(true);
    setKicker("Spinning…");
    stageFx.energy = 1;
    document.documentElement.classList.add("spinning");
    tap();
    whoosh();
    // If the spin doesn't go through, turn the reel back to what it showed before.
    const restore = () => { void flipTo(idea ? idea.name : "Your next move", ghost(idea ? idea.name : ""), reduce.current ? 0 : 220, idea ? "landed" : "idle").catch(() => {}); };
    try {
    // The words start turning on the tap itself; the answer from the server is picked up while they spin.
    type Reply = { res: Response; j: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
    let reply: Reply | null = null, failed = false;
    const req: Promise<Reply> = fetch("/api/spin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(filters) })
      .then(async (res) => ({ res, j: await res.json().catch(() => ({})) }));
    req.then((v) => { reply = v; }, () => { failed = true; });
    let lead = ghost("");
    if (!reduce.current) {
      while (!reply && !failed) {
        const next = ghost(lead);
        tick(0);
        await flipTo(lead, next, 45);
        lead = next;
      }
    }
    const { res, j } = await req;
    if (!res.ok) {
      stop();
      restore();
      if (j.wallet) setMe((m) => (m ? { ...m, wallet: j.wallet } : m));
      if (j.error === "nospins") { setNetworkUsed(false); setModal("pay"); }
      else if (j.error === "network") { setNetworkUsed(true); setModal("pay"); }
      else if (j.error === "nomatch") toast("Nothing fits all those filters yet. Loosen one and spin again.");
      else if (res.status === 429) toast("Too many tries. Your spin wasn't used. Wait a minute and try again.");
      else toast("Something went wrong. Your spin wasn't used. Try again.");
      return;
    }
    const pick: Idea = j.idea;
    setMe((m) => (m ? { ...m, wallet: j.wallet, streak: j.streak } : m));
    if (!reduce.current) {
      // Decide the whole run up front so the word waiting below the centre is always the one that turns in next.
      const seq: string[] = [];
      for (let k = 0; k < 34; k++) {
        let t;
        do t = names[Math.floor(Math.random() * names.length)]; while ((t === seq[k - 1] || t === pick.name) && names.length > 2);
        seq.push(t);
      }
      seq.push(pick.name);
      if (lead !== pick.name) seq[0] = lead;
      for (let k = 0; k < 34; k++) {
        const p = k / 34, ms = Math.round(45 + Math.pow(p, 3) * 330);
        if (k === 26) stageFx.energy = 0.35;
        tick(p);
        await flipTo(seq[k], seq[k + 1], ms);
      }
    }
    await flipTo(pick.name, ghost(pick.name), reduce.current ? 0 : 520, "landed");
    stop();
    stageFx.pulse = 1;
    chime();
    buzz();
    showIdea(pick);
    setLandKey((k) => k + 1);
    celebrate();
    if (j.cycled) toast("You've now landed on every idea that fits these filters, so they're coming round again. New ideas are added every 7 days.");
    } catch {
      stop();
      restore();
      toast("Couldn't reach SpinDay. Your spin wasn't used. Check your connection and try again.");
    }
  }, [spinning, me, idea, filters, names, flipTo, celebrate, toast, showIdea, ghost]);

  const afterSignIn = useCallback(async () => {
    const data = await loadMe();
    const next = afterAuth.current;
    afterAuth.current = null;
    if (!data.signedIn) return;
    if (next === "board") { store.set(AFTER_KEY, ""); location.replace(new URL("/leaderboard", location.href)); return; }
    if (next === "pay") setModal("pay");
    else if (next === "spin") setTimeout(() => document.getElementById("spin")?.click(), 300);
  }, [loadMe]);

  const google = async () => {
    if (demo) {
      await fetch("/api/demo/signin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "google-user@demo" }) });
      setModal(null); toast("Demo: signed in as a Google user. Nothing was created."); afterSignIn();
      return;
    }
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback` } });
    if (error) { setBusy(false); toast("Google sign-in isn't working right now. Try email."); }
  };

  const emailSignIn = async (e: React.FormEvent, raw = email) => {
    e.preventDefault();
    const v = raw.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast("Enter your email to continue."); return; }
    if (demo) {
      await fetch("/api/demo/signin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: v }) });
      setModal(null); toast("Demo: signed in. On the real site you'd get an email link."); afterSignIn();
      return;
    }
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email: v, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
    setBusy(false);
    if (error) { toast(error.status === 429 ? "Too many tries. Wait a minute and try again." : "Couldn't send the email. Check the address."); return; }
    setSentTo(v);
    setModal("sent");
  };

  const signOut = async () => {
    setMenu(false);
    await fetch("/auth/signout", { method: "POST" });
    if (supabase) await supabase.auth.signOut().catch(() => {});
    location.reload();
  };

  const buy = async () => {
    setBusy(true);
    const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pack: pack.id }) });
    const j = await r.json().catch(() => ({}));
    if (j.url) { location.href = j.url; return; }
    setBusy(false);
    if (j.test) {
      setModal(null);
      setMe((m) => (m ? { ...m, wallet: j.wallet } : m));
      toast(`Test mode: ${pack.n} spin${pack.n > 1 ? "s" : ""} added. Nothing was charged.`);
      setTimeout(() => document.getElementById("spin")?.click(), 500);
      return;
    }
    if (r.status === 429) { toast("Too many tries. Wait a minute and try again."); return; }
    toast("Payments aren't switched on yet. Your free spin is back tomorrow.");
  };

  const goMonthly = async () => {
    if (!signedIn) {
      setModal(null);
      openAuth("Go unlimited", "Add your email first so your plan works on any device. No password needed.", "pay");
      return;
    }
    setBusy(true);
    const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan: "monthly" }) });
    const j = await r.json().catch(() => ({}));
    if (j.url) { location.href = j.url; return; }
    setBusy(false);
    if (j.test) {
      setModal(null);
      setMe((m) => (m ? { ...m, wallet: j.wallet } : m));
      toast("Test mode: unlimited spins for 30 days. Nothing was charged.");
      return;
    }
    if (r.status === 429) { toast("Too many tries. Wait a minute and try again."); return; }
    if (j.error === "already") { toast("You're already on the unlimited plan."); return; }
    toast("Payments aren't switched on yet.");
  };

  const managePlan = async () => {
    setMenu(false);
    const r = await fetch("/api/portal", { method: "POST" });
    const j = await r.json().catch(() => ({}));
    if (j.url) location.href = j.url;
    else toast("Couldn't open your plan settings. Try again in a minute.");
  };

  const deleteAccount = async () => {
    setBusy(true);
    const r = await fetch("/api/account/delete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ confirm: "DELETE" }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setBusy(false); toast(j.error ?? "Couldn't delete your account. Try again."); return; }
    if (supabase) await supabase.auth.signOut().catch(() => {});
    location.replace("/");
  };

  const lock = () => {
    tap();
    setLocked(true);
    savePlan(true, checked);
    toast("Locked in. Day 1 of your streak.");
    document.getElementById("plan")?.scrollIntoView({ behavior: reduce.current ? "auto" : "smooth" });
  };

  const toggle = (k: string) => {
    const c = { ...checked, [k]: !checked[k] };
    setChecked(c);
    savePlan(locked, c);
    if (stepKeys.every((s) => c[s])) toast("All done. That's a day won.");
  };

  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast("Copied. Paste it into your DM."); }
    catch { toast("Couldn't copy. Press and hold the text to copy it."); }
  };

  const clip = async () => {
    if (!idea) { toast("Spin first, then make your clip."); return; }
    setClipBusy(true);
    try {
      const ghosts = names.filter((n) => n !== idea.name).sort(() => Math.random() - 0.5);
      const file = await makeClip(idea.name, ghosts);
      const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
      if (nav.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "My spin" }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast("Clip saved. Post it on TikTok, Reels or Shorts.");
      }
    } catch {
      toast("This browser can't record clips. Try Chrome or Safari.");
    }
    setClipBusy(false);
  };

  const toggleSound = () => {
    const on = !sound;
    setSoundMuted(!on);
    setSound(on);
    if (on) tap();
  };

  /* The card leans a little toward a mouse pointer and a soft highlight follows it. Touch screens skip this. */
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reduce.current) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--ry", `${((x - 0.5) * 3).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - y) * 2.4).toFixed(2)}deg`);
  };
  const untilt = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setModal(null); setMenu(false); setAsk(null); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* Cards marked data-tilt lean toward the cursor; the phone mock plays its feed while it is on screen. */
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cur: HTMLElement | null = null;
    const rest = (el: HTMLElement) => { el.style.setProperty("--trx", "0deg"); el.style.setProperty("--try", "0deg"); el.classList.remove("tilting"); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (cur && cur !== el) rest(cur);
      cur = el;
      if (!el) return;
      const r = el.getBoundingClientRect(), max = Number(el.dataset.tilt) || 8;
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add("tilting");
      el.style.setProperty("--tmx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--tmy", `${(y * 100).toFixed(1)}%`);
      el.style.setProperty("--try", `${((x - 0.5) * max).toFixed(2)}deg`);
      el.style.setProperty("--trx", `${((0.5 - y) * max * 0.8).toFixed(2)}deg`);
    };
    const leave = () => { if (cur) rest(cur); cur = null; };
    document.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    const io = new IntersectionObserver((ens) => ens.forEach((en) => en.target.classList.toggle("inview", en.isIntersecting)), { threshold: 0.3 });
    document.querySelectorAll(".phone, .fcard, .card[data-tilt]").forEach((el) => io.observe(el));
    return () => { document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", leave); io.disconnect(); };
  }, []);

  /* ---------- view ---------- */
  const w = me?.wallet;
  const signedIn = !!me?.signedIn;
  const streak = me?.streak ?? 0;
  const pill = w?.unlimited ? "Unlimited spins" : w?.freeLeft ? "1 free spin today" : w && w.credits > 0 ? `${w.credits} spin${w.credits > 1 ? "s" : ""} left` : "Free spin used";
  const spinLabel = w?.unlimited ? (idea ? "Spin again" : "Spin") : !w || w.freeLeft ? "Spin" : w && w.credits > 0 ? "Spin again" : "Spin again · $1";
  const daily = w?.unlimited
    ? <>You&apos;re on <b>unlimited spins</b>. Spin as much as you want.</>
    : w && !w.freeLeft
    ? <>Your <b>free spin</b> comes back tomorrow. Extra spins are $1.</>
    : <>You get <b>1 free spin every day</b>. Extra spins are $1.</>;
  const initial = (me?.email ?? "?").trim().charAt(0).toUpperCase() || "?";

  return (
    <>
      <div className={`backdrop${holiday ? ` ${holiday}` : ""}`} aria-hidden="true" />
      {testSpins && <div className="notice"><b>Test site.</b> Unlimited free spins here, and they don&apos;t count toward streaks or the leaderboard.</div>}
      {demo && <div className="notice"><b>Preview mode.</b> Sign-in and payments are pretend until the accounts are connected.</div>}
      <header className="topbar">
        <div className="in">
          <div className="brand">spin<i>day</i></div>
          <div className="filters" role="group" aria-label="Filters">
            {FILTER_GROUPS.map((g) => (
              <div className="fg" key={g.key}>
                <span>{g.label}</span>
                {g.opts.map(([v, label]) => (
                  <button key={v} className="chip" aria-pressed={filters[g.key] === v} disabled={spinning}
                    onClick={() => choose(g.key, v)}>{label}</button>
                ))}
              </div>
            ))}
          </div>
          <div className="right">
            <a className="pill rankpill" href="/leaderboard" title="Ranks and leaderboard" aria-label="Leaderboard"><span aria-hidden="true">🏆</span><span> Leaderboard</span></a>
            {streak > 0 && <span className="pill streak" title="Days in a row you've spun"><span aria-hidden="true">🔥 </span>{streak}-day streak</span>}
            <span className="pill">{me ? pill : " "}</span>
            {me && !signedIn && (
              <button className="signbtn" onClick={() => openAuth("Save your streak", "Optional. Add your email so your streak, plans and spins follow you to any device.")}>Sign in</button>
            )}
            {signedIn && (
              <div className="acct">
                <button className="avatar" aria-label="Account menu" aria-haspopup="true" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>{initial}</button>
                {menu && (
                  <div className="menu">
                    <small>{me?.email}</small>
                    <a href="/leaderboard">Leaderboard and rank</a>
                    {w?.unlimited
                      ? <button onClick={managePlan}>Manage plan</button>
                      : <button onClick={() => { setMenu(false); setModal("pay"); }}>Buy spins</button>}
                    <button onClick={signOut}>Sign out</button>
                    <button className="danger" onClick={() => { setMenu(false); setModal("delete"); }}>Delete my account</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
      <div className="ticker" aria-hidden="true"><div>{"ONE FREE SPIN EVERY DAY   ·   NEW IDEAS EVERY SEVEN DAYS   ·   NO COURSES   ·   NO GURUS   ·   SPIN   ·   ACT   ·   REPEAT   ·   ".repeat(2)}</div></div>

      <main id="main" className={holiday === "xmas" ? "wx" : undefined}>
        <div className={`in hero${holiday ? ` ${holiday}` : ""}`} id="top">
          {holiday === "xmas" && <p className="festive"><span aria-hidden="true">❄</span> Merry Christmas from SpinDay</p>}
          <h1 className="headline">Stop scrolling. <mark>Spin</mark> for today&apos;s money move.</h1>
          <div className={`screen${idea ? " has-idea" : ""}`} ref={screenRef} onPointerMove={tilt} onPointerLeave={untilt}>
            <span className="sticker s1">1 free spin daily</span>
            <span className="sticker s2">New ideas weekly</span>
            <button className="soundbtn" type="button" aria-pressed={sound} aria-label={sound ? "Mute sounds" : "Turn sounds on"} title={sound ? "Mute sounds" : "Turn sounds on"} onClick={toggleSound}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" />{sound ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}</svg>
            </button>
            <div className="kicker">{kicker}</div>
            <div className="drum"><ReelStage /><div className="reel" ref={reelRef} aria-hidden="true" /><i className="glass" aria-hidden="true" /></div>
            <p className="sr" role="status">{spinning ? "Spinning" : idea ? `You landed on: ${idea.name}` : ""}</p>
            <div className="cta">
              <button className={`btn${!idea && !spinning ? " idle" : ""}`} id="spin" disabled={spinning || !me} onClick={spin}>{spinLabel}</button>
              {idea && !locked && <button className="btn pinkb" disabled={spinning} onClick={lock}>Lock it in</button>}
            </div>
            <div className="daily">{daily}</div>
            {idea && !spinning && (
              <div className="landing show" key={landKey}>
                {idea.plain && idea.plain !== idea.name && <p className="plain"><span>In plain words</span>{idea.plain}</p>}
                <p className="how"><b>How you get paid:</b> {idea.how}</p>
                <div className="stats">
                  {[["First try could make", idea.earn], ["Costs", idea.cost], ["Time", TIME_LABEL[idea.time]], ["Level", idea.diff]].map(([k, v]) => (
                    <div className="stat" key={k}><small>{k}</small><strong>{v}</strong></div>
                  ))}
                </div>
                {idea.later && (
                  <div className="later" data-tilt="5">
                    <small>Where this can go</small>
                    <strong>{idea.later}<span> a month</span></strong>
                    <p>Some people who stick with this for {idea.laterWhen} get here. Most earn less, and nothing is guaranteed.</p>
                    <svg viewBox="0 0 120 48" aria-hidden="true"><path d="M2 44 C 30 43, 52 38, 72 26 S 104 6, 118 3" /><circle cx="118" cy="3" r="2.6" /></svg>
                  </div>
                )}
                <p className="realtalk"><b>Real talk</b>{idea.real}</p>
                {!signedIn && (
                  <form className="savestreak" onSubmit={(e) => emailSignIn(e, saveEmail)} noValidate>
                    <p><b>{streak > 1 ? `Keep your ${streak}-day streak.` : "Start a streak."}</b> Add your email so it isn&apos;t lost if you clear your browser. Optional, no password.</p>
                    <div>
                      <label className="sr" htmlFor="saveemail">Email</label>
                      <input id="saveemail" type="email" placeholder="you@email.com" autoComplete="email" value={saveEmail} onChange={(e) => setSaveEmail(e.target.value)} />
                      <button className={`btn white${busy ? " busy" : ""}`} type="submit">Save it</button>
                    </div>
                    <small className="consent">We only use it to sign you in. No marketing. By continuing you confirm you&apos;re 13 or older and agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy</a>.</small>
                  </form>
                )}
                <a className="scrollcue" href="#plan">See the full plan ↓</a>
              </div>
            )}
          </div>
        </div>

        <section className="block" id="plan"><div className="in">
          <div className="bhead"><h2>{idea ? idea.name : "Your plan"}</h2><span className="tag">{!idea ? "Spin to unlock" : idea.plan.kind === "full" ? "Full step-by-step plan" : "Quick-start plan"}</span></div>
          {idea && !locked && (
            <div className="lockbar"><p>No overthinking. Lock it in and tick it off as you go.</p><button className="btn white" onClick={lock}>Lock it in</button></div>
          )}
          <div className="progress" aria-hidden="true"><i style={{ width: `${stepKeys.length ? (doneCount / stepKeys.length) * 100 : 0}%` }} /></div>
          {!idea && (
            <div className="card" data-tilt="4"><h3>Spin first</h3><p style={{ margin: 0 }}>Your step-by-step plan shows up here, with the exact sites to use and what to say.</p></div>
          )}
          {idea?.plan.kind === "full" && (
            <>
              {idea.plan.guide.phases.map((ph, pi) => (
                <div className="phase" key={pi}>
                  <div className="phase-label"><span className="when">{ph.when}</span><span className="sub">{ph.sub}</span></div>
                  <ol className="steps">
                    {ph.steps.map((s, si) => {
                      const k = `${pi}-${si}`;
                      return (
                        <li className={`step${checked[k] ? " done" : ""}`} key={k}>
                          <input type="checkbox" disabled={!locked} checked={!!checked[k]} onChange={() => toggle(k)} aria-label={s.t} />
                          <div className="t">{s.t}{s.min && <span className="mins">{s.min}</span>}</div>
                          {s.d && <p className="d" dangerouslySetInnerHTML={{ __html: s.d }} />}
                          {s.go && <div className="go">{s.go.map(([l, u]) => <a key={u} href={u} target="_blank" rel="noopener noreferrer">{l} ↗</a>)}</div>}
                          {s.script && <div className="script"><button className="copy" type="button" onClick={() => copy(s.script!)}>Copy</button><span>{s.script}</span></div>}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
              <div className="twocol">
                <div className="card">
                  <h3>How it makes money</h3>
                  <div className="tablewrap"><table><thead><tr><th>Option</th><th>What it is</th><th>Price or payout</th></tr></thead>
                    <tbody>{idea.plan.guide.pricing.map((r) => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td className="num">{r[2]}</td></tr>)}</tbody></table></div>
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>{idea.plan.guide.pricenote}</p>
                </div>
                <div className="card"><h3>Mistakes that kill this</h3><ul className="bad">{idea.plan.guide.mistakes.map((m, i) => <li key={i} dangerouslySetInnerHTML={{ __html: m }} />)}</ul></div>
              </div>
            </>
          )}
          {idea?.plan.kind === "short" && (
            <>
              <ol className="steps">
                {idea.plan.steps.map((s, i) => {
                  const k = `s-${i}`;
                  return (
                    <li className={`step${checked[k] ? " done" : ""}`} key={k}>
                      <input type="checkbox" disabled={!locked} checked={!!checked[k]} onChange={() => toggle(k)} aria-label={s} />
                      <div className="t">{s}</div>
                    </li>
                  );
                })}
              </ol>
              <p style={{ color: "var(--muted)", marginTop: 20 }}>What you&apos;ll use: {idea.plan.tools.join(", ")}.</p>
            </>
          )}
          {idea && (
            <div className="lockbar" style={{ marginTop: 28 }}>
              <p><b style={{ color: "var(--fg)", fontWeight: 600 }}>Did it?</b> Post a video of you doing it to rank up on the leaderboard.</p>
              <a className="btn white" href="/leaderboard" style={{ textDecoration: "none" }}>Post proof</a>
            </div>
          )}
          {idea && (
            <p className="disclaim">
              <b>Heads up:</b> this is an idea, not a promise. Earnings are rough ranges and many people make less or nothing. It isn&apos;t financial, legal or tax advice. Follow each site&apos;s rules and age limits and the laws where you live. <a href="/terms">Terms</a>
            </p>
          )}
        </div></section>

        <section className="block" id="fresh"><div className="in">
          <div className="bhead"><h2>Fresh every 7 days</h2><span className="tag">{nextDrop}</span></div>
          <div className="fresh">
            <div className="fcard" data-tilt="14"><span className="big">+</span><h3>New ideas added</h3><p>Every 7 days we add new money moves that have a better chance of working right now.</p></div>
            <div className="fcard" data-tilt="14"><span className="big">−</span><h3>Outdated ones removed</h3><p>Ideas that stop working, like a dead app or a played-out trend, get pulled from the spin.</p></div>
            <div className="fcard" data-tilt="14"><span className="big">↻</span><h3>Plans kept current</h3><p>Steps, links and prices get updated so the plan you land on still works this week.</p></div>
          </div>
        </div></section>

        <section className="block" id="share"><div className="in">
          <div className="bhead"><h2>Post your spin</h2></div>
          <div className="share">
            <div className="phonewrap">
              <div className="phone" data-tilt="16" role="img" aria-label={`A phone scrolling past short videos and stopping on your clip: what am I doing today? ${idea ? idea.name : "Your next move"}`}>
                <div className="reelv" aria-hidden="true">
                  {[...CLIPS, null, CLIPS[0]].map((c, i) => c ? (
                    <div className="clipv" key={i} style={{ backgroundImage: `url(/feed/${c.img}.webp)` }}>
                      <div className="rail">
                        <span><svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10z" /></svg>{c.likes}</span>
                        <span><svg viewBox="0 0 24 24"><path d="M4 5.5h16v10.5H9.5L5 19.5v-3.5H4z" /></svg>{c.talk}</span>
                        <span><svg viewBox="0 0 24 24"><path d="M13 5l7 6.500-7 6.500v-4c-4.500 0-7.200 1.300-9 4 .4-5 3.200-8.500 9-9z" /></svg></span>
                      </div>
                      <div className="cap"><b>{c.who}</b>{c.text}</div>
                    </div>
                  ) : (
                    <div className="clipv mine" key={i}>
                      <div className="q">what am I doing today?</div>
                      <div className="res">{idea ? idea.name : "Your next move"}</div>
                      <div className="wm">spinday</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="sharecopy">
              <p><b>One tap makes a 9:16 clip</b> of the words flying past and landing on yours, ready for TikTok, Reels or Shorts.</p>
              <button className={`btn${clipBusy ? " busy" : ""}`} onClick={clip} disabled={clipBusy}>{clipBusy ? "Recording…" : "Make my clip"}</button>
            </div>
          </div>
        </div></section>
      </main>
      <Footer credit={holiday === "xmas" ? <>Photos by Renato Muolo, Teo Leguay, Anurag Bhgsain and others on <a href="https://unsplash.com" rel="noopener">Unsplash</a>.</> : undefined} />

      {ask !== null && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="askt">
          <div className="mcard ask">
            <span className="qnum">Question {ask + 1} of {FILTER_GROUPS.length}</span>
            <h3 id="askt">{QUESTIONS[FILTER_GROUPS[ask].key]}</h3>
            <div className="answers">
              {FILTER_GROUPS[ask].opts.map(([v, label]) => (
                <button key={v} className="auth" aria-pressed={filters[FILTER_GROUPS[ask].key] === v} onClick={() => answer(FILTER_GROUPS[ask].key, v)}>{label}</button>
              ))}
            </div>
            <div className="askfoot">
              {ask > 0
                ? <button className="linkbtn" onClick={() => setAsk(ask - 1)}>← Back</button>
                : <span />}
              <button className="linkbtn" onClick={closeAsk}>Skip</button>
            </div>
            <p className="askhint">You can change these anytime in the bar at the top.</p>
          </div>
        </div>
      )}

      {modal === "auth" && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="autht" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="mcard">
            <h3 id="autht">{authCopy.title}</h3>
            <p>{authCopy.why}</p>
            <button className={`auth${busy ? " busy" : ""}`} onClick={google}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z" /><path fill="#34A853" d="M12 23.5c3.1 0 5.7-1 7.6-2.8l-3.7-2.9c-1 .7-2.4 1.1-3.9 1.1-3 0-5.5-2-6.4-4.7H1.8v3A11.5 11.5 0 0 0 12 23.5z" /><path fill="#FBBC05" d="M5.6 14.2a6.9 6.9 0 0 1 0-4.4v-3H1.8a11.5 11.5 0 0 0 0 10.4z" /><path fill="#EA4335" d="M12 4.6c1.7 0 3.2.6 4.4 1.7l3.3-3.3A11.5 11.5 0 0 0 1.8 6.8l3.8 3C6.5 6.6 9 4.6 12 4.6z" /></svg>
              Continue with Google
            </button>
            <div className="or"><span>or</span></div>
            <form className="emailform" onSubmit={emailSignIn} noValidate>
              <label className="sr" htmlFor="email">Email</label>
              <input type="email" id="email" placeholder="you@email.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button className={`auth emailbtn${busy ? " busy" : ""}`} type="submit">Email me a sign-in link</button>
            </form>
            <button className="btn white" onClick={() => { setModal(null); afterAuth.current = null; store.set(AFTER_KEY, ""); }}>Not now</button>
            <p className="consent">By continuing you confirm you&apos;re 13 or older (under 18: with a parent or guardian&apos;s OK) and agree to the <a href="/terms">Terms</a> and <a href="/privacy">Privacy policy</a>. We only use your email to sign you in and for receipts.</p>
          </div>
        </div>
      )}

      {modal === "sent" && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="sentt" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="mcard sent">
            <span className="big" aria-hidden="true">✉️</span>
            <h3 id="sentt">Check your email</h3>
            <p>We sent a sign-in link to <b>{sentTo}</b>. Open it on this device and you&apos;ll land back here, signed in.</p>
            <button className="btn white" onClick={() => setModal(null)}>Done</button>
          </div>
        </div>
      )}

      {modal === "pay" && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="payt" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="mcard">
            {w && !w.freeLeft && <span className="tag" style={{ alignSelf: "flex-start" }}>{networkUsed ? "Today's free spin on this Wi-Fi is used" : "Today's free spin is used"}</span>}
            <h3 id="payt">Keep spinning</h3>
            <p>{networkUsed && !signedIn
              ? "Someone on this network already used today's free spin. Add your email to get your own, or grab one now."
              : "Your free spin comes back tomorrow. Want another one now? Bought spins never expire."}</p>
            <div className="packs">
              {PACKS.map((p) => (
                <button key={p.id} className="pack" aria-pressed={pack.id === p.id} onClick={() => setPack(p)}>
                  <b>{p.n} spin{p.n > 1 ? "s" : ""}</b><span>${p.price}</span><em>{p.note || " "}</em>
                </button>
              ))}
            </div>
            <button className={`btn${busy ? " busy" : ""}`} onClick={buy}>Pay ${pack.price} and spin</button>
            <div className="plan">
              <div><b>Unlimited · $10/month</b><span>Spin as much as you want. Renews monthly until you cancel, anytime from your account menu.</span></div>
              <button className={`btn white${busy ? " busy" : ""}`} onClick={goMonthly}>Go unlimited</button>
            </div>
            {!signedIn && (
              <button className="linkbtn" type="button" onClick={() => { setModal(null); openAuth(networkUsed ? "Get your own free spin" : "Keep your spins safe", "Add your email (optional). Spins you buy and your streak stay with you on any device.", networkUsed ? "spin" : "pay"); }}>
                {networkUsed ? "Add my email for my own free spin" : "Add my email so my spins are saved"}
              </button>
            )}
            <button className="btn white" onClick={() => setModal(null)}>Maybe tomorrow</button>
            <p className="consent">Prices in US dollars, no extra fees. All sales are final: spins are delivered right away, so there are no refunds except where the law requires. By paying you agree to the <a href="/terms">Terms</a> and <a href="/refunds">Refund policy</a>.</p>
            <p className="demo">{paymentsLive ? "Secure checkout by Stripe" : "Test mode · no real payment"}</p>
          </div>
        </div>
      )}

      {modal === "delete" && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="delt" onClick={(e) => e.target === e.currentTarget && !busy && setModal(null)}>
          <div className="mcard">
            <h3 id="delt">Delete your account?</h3>
            <p>This permanently deletes your sign-in, email, streak, spins, leaderboard name and proof videos. {w?.unlimited ? "Your unlimited plan is cancelled now. " : ""}Unused spins are lost and nothing is refunded. It can&apos;t be undone.</p>
            <button className="btn white" onClick={() => setModal(null)} disabled={busy}>Keep my account</button>
            <button className={`btn dangerbtn${busy ? " busy" : ""}`} onClick={deleteAccount} disabled={busy}>{busy ? "Deleting…" : "Delete everything"}</button>
          </div>
        </div>
      )}

      {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
    </>
  );
}
