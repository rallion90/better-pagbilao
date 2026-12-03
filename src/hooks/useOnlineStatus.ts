import { useSyncExternalStore } from "react"

/** navigator.onLine, kept up to date. */
export function useOnlineStatus() {
    return useSyncExternalStore(
        (listener) => {
            window.addEventListener("online", listener)
            window.addEventListener("offline", listener)
            return () => {
                window.removeEventListener("online", listener)
                window.removeEventListener("offline", listener)
            }
        },
        () => navigator.onLine,
        () => true,
    )
}
