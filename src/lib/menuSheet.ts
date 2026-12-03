// Open/closed state of the phone menu sheet (src/components/layout/MobileMenuSheet.tsx), shared by the
// bottom navigation's Menu tab and anything else that opens it.
//
// Like a native Android sheet, the phone's Back button closes it instead of leaving the page: opening adds
// a history entry for the same URL, and going back from it closes the sheet.

import { useSyncExternalStore } from "react"

const SHEET_STATE_KEY = "bpMenuSheet"

let open = false
const listeners = new Set<() => void>()

function set(value: boolean) {
    if (open === value) return
    open = value
    listeners.forEach((listener) => listener())
}

const sheetEntryIsCurrent = () => Boolean((window.history.state as Record<string, unknown> | null)?.[SHEET_STATE_KEY])

if (typeof window !== "undefined") {
    window.addEventListener("popstate", () => {
        if (open && !sheetEntryIsCurrent()) set(false)
    })
}

export function openMenuSheet() {
    if (open) return
    window.history.pushState({ ...(window.history.state ?? {}), [SHEET_STATE_KEY]: true }, "")
    set(true)
}

/** Close the sheet, removing its history entry. */
export function closeMenuSheet() {
    if (!open) return
    if (sheetEntryIsCurrent()) window.history.back()
    else set(false)
}

/**
 * Close the sheet because a link in it is being followed. Returns whether that navigation should replace
 * the current history entry (the sheet's), so Back from the new page returns to the page under the sheet.
 */
export function closeMenuSheetForNavigation(): boolean {
    const replace = sheetEntryIsCurrent()
    set(false)
    return replace
}

export function useMenuSheetOpen() {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener)
            return () => listeners.delete(listener)
        },
        () => open,
        () => false,
    )
}
