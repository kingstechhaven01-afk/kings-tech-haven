"use client";
import { useEffect } from "react";
import { useStore } from "@/components/store/StoreProvider";
import { captureInstallPrompt, refreshPush, registerServiceWorker } from "./pwa";

let started = false;

/** Starts the app engine (service worker) and keeps push notifications linked to the signed-in person. */
export function AppRegister() {
  const { user } = useStore();
  useEffect(() => {
    if (started) return;
    started = true;
    captureInstallPrompt();
    const go = () => registerServiceWorker();
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
  }, []);
  // Signing in or out on a phone with notifications on: move the phone to the right account.
  useEffect(() => {
    const t = setTimeout(() => refreshPush(), 2500);
    return () => clearTimeout(t);
  }, [user?.id]);
  return null;
}
