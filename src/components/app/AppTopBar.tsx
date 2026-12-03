import { ArrowLeft, Languages } from "lucide-react"
import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router"
import { useLanguage } from "../../i18n/useLanguage"

const SITE_NAME = "Better Pagbilao"

/** The screen's name: the page title without the " | Better Pagbilao…" suffix. */
function screenTitle() {
    const title = document.title.split(" | ")[0]?.trim()
    return title && !title.startsWith(SITE_NAME) ? title : SITE_NAME
}

/** Follows document.title, which each page sets for itself (useSeo). */
function useScreenTitle() {
    const [title, setTitle] = useState(screenTitle)
    useEffect(() => {
        const observer = new MutationObserver(() => setTitle(screenTitle()))
        observer.observe(document.head, { childList: true, subtree: true, characterData: true })
        return () => observer.disconnect()
    }, [])
    return title
}

/**
 * Material 3 top app bar, shown only in the installed app (the website keeps its own header).
 * Home: app icon and name. Other screens: back arrow and the screen's title. Gains a shadow once the
 * screen scrolls under it, like a native app bar.
 */
const AppTopBar = () => {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const { lang, setLang } = useLanguage()
    const title = useScreenTitle()
    const [scrolled, setScrolled] = useState(false)
    const isHome = pathname === "/"

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 4)
        onScroll()
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => window.removeEventListener("scroll", onScroll)
    }, [])

    const goBack = () => {
        // Opened straight on this screen (e.g. from a shortcut): Back goes to Home instead of leaving the app.
        const index = (window.history.state as { idx?: number } | null)?.idx ?? 0
        if (index > 0) navigate(-1)
        else navigate("/", { replace: true })
    }

    return (
        <div
            className={`sticky top-0 z-50 hidden bg-white pt-[env(safe-area-inset-top)] transition-shadow duration-200 app:block ${
                scrolled ? "shadow-[0_1px_3px_rgba(23,32,51,0.12),0_4px_12px_rgba(23,32,51,0.06)]" : ""
            }`}
        >
            <div className="flex h-16 items-center gap-1 px-1">
                {isHome ? (
                    <span className="flex min-w-0 flex-1 items-center gap-3 pl-3">
                        <img src="/icon-192.png" alt="" className="h-9 w-9 shrink-0 rounded-[10px]" />
                        <span className="truncate text-[20px] font-black tracking-tight text-bayan-ink">
                            <span className="text-bayan-blue">Better</span> Pagbilao
                        </span>
                    </span>
                ) : (
                    <>
                        <button
                            type="button"
                            onClick={goBack}
                            aria-label="Back"
                            className="tap-target grid h-12 w-12 shrink-0 place-items-center rounded-full text-bayan-ink active:bg-slate-100"
                        >
                            <ArrowLeft className="h-6 w-6" />
                        </button>
                        <p className="min-w-0 flex-1 truncate text-[20px] font-bold text-bayan-ink">
                            {title}
                        </p>
                    </>
                )}

                <button
                    type="button"
                    onClick={() => setLang(lang === "en" ? "tl" : "en")}
                    aria-label={lang === "en" ? "Switch to Tagalog" : "Switch to English"}
                    className="tap-target inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-black text-slate-700 active:bg-slate-100"
                >
                    <Languages className="h-5 w-5" aria-hidden="true" />
                    {lang === "en" ? "EN" : "TL"}
                </button>
            </div>
        </div>
    )
}

export default AppTopBar
