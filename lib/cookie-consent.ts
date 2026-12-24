"use client"

import { useSyncExternalStore } from "react"

const STORAGE_KEY = "truetouch-cookie-consent"
const OPEN_EVENT = "truetouch:open-cookie-preferences"

export type CookieCategory = "analytics" | "marketing"

export type CookieConsentState = {
  necessary: true
  analytics: boolean
  marketing: boolean
  updatedAt: string
}

const listeners = new Set<() => void>()
let cached: CookieConsentState | null | undefined

function readStorage(): CookieConsentState | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>
    return {
      necessary: true,
      analytics: parsed.analytics === true,
      marketing: parsed.marketing === true,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    }
  } catch {
    return null
  }
}

function getSnapshot(): CookieConsentState | null {
  if (cached === undefined) cached = readStorage()
  return cached
}

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return
    cached = readStorage()
    notify()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function saveCookieConsent(choice: { analytics: boolean; marketing: boolean }) {
  const state: CookieConsentState = {
    necessary: true,
    analytics: choice.analytics,
    marketing: choice.marketing,
    updatedAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage can be blocked; the choice then applies only until the page reloads.
  }
  cached = state
  notify()
}

export function getCookieConsent() {
  return getSnapshot()
}

export function hasCookieConsent(category: CookieCategory) {
  return getSnapshot()?.[category] === true
}

export function useCookieConsent() {
  return useSyncExternalStore(subscribe, getSnapshot, () => null)
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

export function onOpenCookiePreferences(listener: () => void) {
  window.addEventListener(OPEN_EVENT, listener)
  return () => window.removeEventListener(OPEN_EVENT, listener)
}
