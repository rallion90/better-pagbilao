import { CloudOff, Wifi } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useOnlineStatus } from "../../hooks/useOnlineStatus"
import { useLanguage } from "../../i18n/useLanguage"

const BACK_ONLINE_MS = 3000

/**
 * Android-style snackbar: stays up while the phone has no connection (the service worker is serving saved
 * pages), and says "Back online" for a moment when the connection returns.
 */
const ConnectionSnackbar = () => {
    const online = useOnlineStatus()
    const { t } = useLanguage()
    const [showBackOnline, setShowBackOnline] = useState(false)
    const wasOffline = useRef(!online)

    useEffect(() => {
        if (!online) {
            wasOffline.current = true
            return
        }
        if (!wasOffline.current) return
        wasOffline.current = false
        setShowBackOnline(true)
        const timer = window.setTimeout(() => setShowBackOnline(false), BACK_ONLINE_MS)
        return () => window.clearTimeout(timer)
    }, [online])

    if (online && !showBackOnline) return null

    return (
        <div
            role="status"
            className="snackbar fixed inset-x-3 bottom-[calc(var(--bottom-nav-offset)+0.75rem)] z-75 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-bayan-ink px-4 py-3 text-sm font-semibold text-white shadow-2xl xl:bottom-6"
        >
            {online ? <Wifi className="h-4.5 w-4.5 shrink-0 text-emerald-300" aria-hidden="true" /> : <CloudOff className="h-4.5 w-4.5 shrink-0 text-bayan-gold" aria-hidden="true" />}
            <span>{online ? t.app.backOnline : t.app.offline}</span>
        </div>
    )
}

export default ConnectionSnackbar
