"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const MINIMUM_VISIBLE_MS = 240;
const MAXIMUM_VISIBLE_MS = 15_000;

export default function GlobalNavigationLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const pendingRef = useRef(false);
  const previousPathRef = useRef(pathname);
  const startedAtRef = useRef(Date.now());
  const hideTimerRef = useRef<number | undefined>(undefined);
  const fallbackTimerRef = useRef<number | undefined>(undefined);

  const start = useCallback(() => {
    pendingRef.current = true;
    startedAtRef.current = Date.now();
    setVisible(true);
    window.clearTimeout(hideTimerRef.current);
    window.clearTimeout(fallbackTimerRef.current);
    fallbackTimerRef.current = window.setTimeout(() => {
      pendingRef.current = false;
      setVisible(false);
    }, MAXIMUM_VISIBLE_MS);
  }, []);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => setVisible(false), 520);

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.dataset.noGlobalLoader !== undefined) return;

      try {
        const destination = new URL(anchor.href, window.location.href);
        if (destination.origin !== window.location.origin) return;
        if (destination.pathname === window.location.pathname) return;
        start();
      } catch {
        // Ignore malformed or non-navigation links.
      }
    };

    const handleNavigationStart = () => start();
    const handleNavigationFinish = () => {
      pendingRef.current = false;
      window.clearTimeout(hideTimerRef.current);
      window.clearTimeout(fallbackTimerRef.current);
      setVisible(false);
    };
    document.addEventListener("click", handleClick, true);
    window.addEventListener("eventflow:navigation-start", handleNavigationStart);
    window.addEventListener("eventflow:navigation-finish", handleNavigationFinish);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearTimeout(hideTimerRef.current);
      window.clearTimeout(fallbackTimerRef.current);
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("eventflow:navigation-start", handleNavigationStart);
      window.removeEventListener("eventflow:navigation-finish", handleNavigationFinish);
    };
  }, [start]);

  useEffect(() => {
    const pathChanged = previousPathRef.current !== pathname;
    previousPathRef.current = pathname;
    if (pathChanged && !pendingRef.current) start();
    if (!pendingRef.current) return;
    window.clearTimeout(fallbackTimerRef.current);
    const remaining = Math.max(0, MINIMUM_VISIBLE_MS - (Date.now() - startedAtRef.current));
    hideTimerRef.current = window.setTimeout(() => {
      pendingRef.current = false;
      setVisible(false);
    }, remaining);
  }, [pathname, start]);

  if (!visible) return null;

  return (
    <div className="global-navigation-loader" role="status" aria-live="polite" aria-label="Chargement de la page">
      <span className="global-navigation-loader__ring" aria-hidden="true">
        <img src="/eventflow6.svg" alt="" width="27" height="27" />
      </span>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
