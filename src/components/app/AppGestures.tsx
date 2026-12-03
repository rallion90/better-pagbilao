import { RefreshCw } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { isAppMode } from "../../lib/appMode"

/** How far (in px, after resistance) the screen has to be pulled to refresh. */
const PULL_TO_REFRESH = 72
const PULL_MAX = 110
const RESISTANCE = 0.5
/** Elements where a drag means something else (maps, sheets and dialogs scroll on their own). */
const NO_PULL = ".leaflet-container, [role='dialog'], input, textarea, select"
const RIPPLE_TARGET = "a, button, [role='button'], summary"
const RIPPLE_MAX_WIDTH = 720

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Material touch ripple, drawn in a fixed layer over the control so the control itself is never changed. */
function ripple(event: PointerEvent) {
    if (event.button !== 0 || !isAppMode() || reducedMotion()) return
    const target = (event.target as Element | null)?.closest<HTMLElement>(RIPPLE_TARGET)
    if (!target || target.closest("[data-no-ripple]")) return
    const rect = target.getBoundingClientRect()
    if (rect.width === 0 || rect.width > RIPPLE_MAX_WIDTH) return

    const style = getComputedStyle(target)
    const layer = document.createElement("span")
    layer.className = "app-ripple-layer"
    layer.setAttribute("aria-hidden", "true")
    Object.assign(layer.style, {
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        borderRadius: style.borderRadius,
        color: style.color,
    })

    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    const wave = document.createElement("span")
    wave.className = "app-ripple"
    Object.assign(wave.style, { left: `${x - radius}px`, top: `${y - radius}px`, width: `${radius * 2}px`, height: `${radius * 2}px` })

    layer.appendChild(wave)
    document.body.appendChild(layer)
    window.setTimeout(() => layer.remove(), 500)
}

/**
 * Native-app touches for the installed app: a ripple on every tap, and pull down at the top of a
 * screen to refresh it. Nothing happens on the website.
 */
const AppGestures = () => {
    const [pull, setPull] = useState(0)
    const [refreshing, setRefreshing] = useState(false)
    const [dragging, setDragging] = useState(false)
    const start = useRef<number | null>(null)
    const current = useRef(0)

    useEffect(() => {
        document.addEventListener("pointerdown", ripple, { capture: true, passive: true })

        const onStart = (event: TouchEvent) => {
            start.current = null
            if (!isAppMode() || window.scrollY > 0 || event.touches.length !== 1) return
            if (document.documentElement.classList.contains("sheet-open")) return
            if ((event.target as Element | null)?.closest(NO_PULL)) return
            start.current = event.touches[0].clientY
            setDragging(true)
        }
        const onMove = (event: TouchEvent) => {
            if (start.current === null) return
            const distance = (event.touches[0].clientY - start.current) * RESISTANCE
            if (distance <= 0 || window.scrollY > 0) {
                current.current = 0
                setPull(0)
                return
            }
            current.current = Math.min(distance, PULL_MAX)
            setPull(current.current)
        }
        const onEnd = () => {
            if (start.current === null) return
            start.current = null
            setDragging(false)
            if (current.current >= PULL_TO_REFRESH) {
                setRefreshing(true)
                setPull(PULL_TO_REFRESH)
                window.setTimeout(() => window.location.reload(), 350)
            } else {
                setPull(0)
            }
            current.current = 0
        }

        document.addEventListener("touchstart", onStart, { passive: true })
        document.addEventListener("touchmove", onMove, { passive: true })
        document.addEventListener("touchend", onEnd)
        document.addEventListener("touchcancel", onEnd)
        return () => {
            document.removeEventListener("pointerdown", ripple, { capture: true })
            document.removeEventListener("touchstart", onStart)
            document.removeEventListener("touchmove", onMove)
            document.removeEventListener("touchend", onEnd)
            document.removeEventListener("touchcancel", onEnd)
        }
    }, [])

    if (pull === 0 && !refreshing) return null

    const progress = Math.min(pull / PULL_TO_REFRESH, 1)
    return (
        <div
            aria-hidden={!refreshing}
            role={refreshing ? "status" : undefined}
            className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4rem)] z-60 flex justify-center"
            style={{ transform: `translateY(${pull - 44}px)`, transition: dragging ? "none" : "transform 200ms ease-out" }}
        >
            <span
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-bayan-blue shadow-[0_2px_8px_rgba(23,32,51,0.25)]"
                style={{ opacity: Math.max(progress, 0.3) }}
            >
                <RefreshCw
                    className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
                    style={refreshing ? undefined : { transform: `rotate(${progress * 270}deg)` }}
                />
                {refreshing ? <span className="sr-only">Refreshing</span> : null}
            </span>
        </div>
    )
}

export default AppGestures
