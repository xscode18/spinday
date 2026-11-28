"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "sd-cookie-ok";
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Site-wide helpers: the cookie notice, and keyboard handling for every pop-up
 * (focus moves into it, Tab stays inside it, and focus returns to where it was on close).
 */
export default function SiteChrome() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = localStorage.getItem(KEY) === "1"; } catch { /* private mode */ }
    const t = setTimeout(() => setShow(!seen), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let current: Element | null = null;
    let before: HTMLElement | null = null;
    const sync = () => {
      const m = document.querySelector(".modal");
      if (m === current) return;
      if (m) {
        if (!current) before = document.activeElement as HTMLElement | null;
        if (!m.contains(document.activeElement)) (m.querySelector(FOCUSABLE) as HTMLElement | null)?.focus();
      } else if (before?.isConnected) before.focus();
      current = m;
    };
    const obs = new MutationObserver(sync);
    obs.observe(document.body, { childList: true, subtree: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !current) return;
      const items = [...current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1], at = document.activeElement;
      if (!current.contains(at)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { obs.disconnect(); document.removeEventListener("keydown", onKey); };
  }, []);

  if (!show) return null;
  const ok = () => { try { localStorage.setItem(KEY, "1"); } catch { /* private mode */ } setShow(false); };
  return (
    <div className="cookiebar" role="region" aria-label="Cookie notice">
      <p>SpinDay only uses the cookies it needs to work: your sign-in and your daily free spin. No ads, no tracking. <Link href="/privacy">Privacy</Link></p>
      <button className="btn white" onClick={ok}>OK</button>
    </div>
  );
}
