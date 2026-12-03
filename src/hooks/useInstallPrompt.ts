import { useSyncExternalStore } from "react"

// "Install app" support. Chrome and Edge on Android fire beforeinstallprompt once the site qualifies;
// the event is kept so a button can show the install dialog later. Safari on iPhone has no such event,
// so there the button explains Share > Add to Home Screen instead.

type InstallPromptEvent = Event & {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

let deferred: InstallPromptEvent | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

const isStandalone = () =>
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)

const isIos = () => typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent)

if (typeof window !== "undefined") {
    window.addEventListener("beforeinstallprompt", (event) => {
        event.preventDefault()
        deferred = event as InstallPromptEvent
        notify()
    })
    window.addEventListener("appinstalled", () => {
        deferred = null
        notify()
    })
}

type InstallState = { mode: "none" } | { mode: "prompt"; install: () => Promise<void> } | { mode: "ios" }

const NONE: InstallState = { mode: "none" }
const IOS: InstallState = { mode: "ios" }
let cachedFor: InstallPromptEvent | null = null
let cachedState: InstallState = NONE

function snapshot(): InstallState {
    if (isStandalone()) return NONE
    if (deferred) {
        if (cachedFor !== deferred) {
            const event = deferred
            cachedFor = event
            cachedState = {
                mode: "prompt",
                install: async () => {
                    await event.prompt()
                    await event.userChoice
                    deferred = null
                    notify()
                },
            }
        }
        return cachedState
    }
    return isIos() ? IOS : NONE
}

/** Whether the site can be installed here, and how. "none" once installed or when the browser can't. */
export function useInstallPrompt() {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener)
            return () => listeners.delete(listener)
        },
        snapshot,
        () => NONE,
    )
}

/** True when the site is running as an installed app rather than in a browser tab. */
export function useIsStandalone() {
    return useSyncExternalStore(
        (listener) => {
            const query = window.matchMedia("(display-mode: standalone)")
            query.addEventListener("change", listener)
            return () => query.removeEventListener("change", listener)
        },
        isStandalone,
        () => false,
    )
}
