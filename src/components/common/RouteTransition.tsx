import { useEffect, useRef } from "react"
import { useLocation, useNavigationType } from "react-router"

/**
 * Screen change animation in the installed app: the new screen slides in going forward, and fades in going
 * back. The animation itself is in index.css (main.route-enter), app mode only, skipped under reduced motion.
 */
const RouteTransition = () => {
    const { pathname } = useLocation()
    const navigationType = useNavigationType()
    const firstRender = useRef(true)

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false
            return
        }
        const main = document.querySelector("main")
        if (!main) return
        main.classList.remove("route-enter", "route-back")
        // Restart the animation when moving again before the last one ended.
        void main.offsetWidth
        main.classList.add("route-enter")
        if (navigationType === "POP") main.classList.add("route-back")
        // Animations inside the page bubble up here too; only the page's own one counts.
        const done = (event: AnimationEvent) => {
            if (event.target === main) main.classList.remove("route-enter", "route-back")
        }
        main.addEventListener("animationend", done)
        return () => main.removeEventListener("animationend", done)
        // eslint-disable-next-line react-hooks/exhaustive-deps -- once per path change
    }, [pathname])

    return null
}

export default RouteTransition
