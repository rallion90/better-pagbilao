import { useEffect, useRef } from "react"
import { useLocation } from "react-router"

/**
 * Fades the page in when the route path changes, like moving between screens in an app. The animation
 * itself is in index.css (main.route-enter): phones and tablets only, skipped under reduced motion.
 */
const RouteTransition = () => {
    const { pathname } = useLocation()
    const firstRender = useRef(true)

    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false
            return
        }
        const main = document.querySelector("main")
        if (!main) return
        main.classList.remove("route-enter")
        // Restart the animation when moving again before the last one ended.
        void main.offsetWidth
        main.classList.add("route-enter")
        // Animations inside the page bubble up here too; only the page's own one counts.
        const done = (event: AnimationEvent) => {
            if (event.target === main) main.classList.remove("route-enter")
        }
        main.addEventListener("animationend", done)
        return () => main.removeEventListener("animationend", done)
    }, [pathname])

    return null
}

export default RouteTransition
