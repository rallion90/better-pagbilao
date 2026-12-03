// "App mode": the site opened from its home-screen icon (installed PWA) on a phone or tablet. In app mode
// the site looks and behaves like an Android app (top app bar, bottom tabs, ripples, pull to refresh);
// everywhere else, phone browsers included, it is the normal website.
//
// The CSS side is the "app:" variant in index.css; keep the two in step.
//
// To check app mode in a normal browser (e.g. Chrome DevTools phone view), open any page with
// ?app-preview=1. It stays on for that browser until ?app-preview=0.

import { useSyncExternalStore } from "react"

const PREVIEW_KEY = "bp_app_preview"
const PREVIEW_CLASS = "app-preview"
const APP_WIDTH = "(width < 80rem)"
const STANDALONE = "(display-mode: standalone)"
/** Status bar colour in the app: white, to match the white top app bar. */
const APP_THEME_COLOR = "#ffffff"

const previewOn = () => document.documentElement.classList.contains(PREVIEW_CLASS)

export function isAppMode() {
    if (typeof window === "undefined") return false
    return (window.matchMedia(STANDALONE).matches || previewOn()) && window.matchMedia(APP_WIDTH).matches
}

/** Run once at startup: applies ?app-preview, and the app's status bar colour. */
export function initAppMode() {
    const params = new URLSearchParams(window.location.search)
    const flag = params.get("app-preview")
    try {
        if (flag === "1") localStorage.setItem(PREVIEW_KEY, "1")
        if (flag === "0") localStorage.removeItem(PREVIEW_KEY)
        if (localStorage.getItem(PREVIEW_KEY) === "1") document.documentElement.classList.add(PREVIEW_CLASS)
    } catch {
        // Storage blocked: preview just isn't remembered.
        if (flag === "1") document.documentElement.classList.add(PREVIEW_CLASS)
    }

    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) return
    const websiteColor = meta.content
    const update = () => {
        meta.content = isAppMode() ? APP_THEME_COLOR : websiteColor
    }
    update()
    window.matchMedia(STANDALONE).addEventListener("change", update)
    window.matchMedia(APP_WIDTH).addEventListener("change", update)
}

export function useIsAppMode() {
    return useSyncExternalStore(
        (listener) => {
            const queries = [window.matchMedia(STANDALONE), window.matchMedia(APP_WIDTH)]
            queries.forEach((query) => query.addEventListener("change", listener))
            return () => queries.forEach((query) => query.removeEventListener("change", listener))
        },
        isAppMode,
        () => false,
    )
}
