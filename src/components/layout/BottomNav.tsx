import { Compass, House, LayoutGrid, Megaphone, PhoneCall, type LucideIcon } from "lucide-react"
import { Link, useLocation } from "react-router"
import { useLanguage } from "../../i18n/useLanguage"
import { openMenuSheet, useMenuSheetOpen } from "../../lib/menuSheet"

type Tab = {
    label: string
    Icon: LucideIcon
    /** Emergency numbers get the red accent so they stand out. */
    urgent?: boolean
} & ({ href: string; isActive: (pathname: string) => boolean } | { onPress: () => void })

/**
 * Android-style bottom navigation for phones and tablets (hidden from xl up, where the header has the full
 * menu). Material 3 layout: icon in a pill that fills when active, short label under it.
 */
const BottomNav = () => {
    const { pathname } = useLocation()
    const { t } = useLanguage()
    const menuOpen = useMenuSheetOpen()

    const tabs: Tab[] = [
        { label: t.nav.home, Icon: House, href: "/", isActive: (path) => path === "/" },
        { label: t.app.news, Icon: Megaphone, href: "/announcements", isActive: (path) => path.startsWith("/announcements") },
        { label: t.nav.hotlines, Icon: PhoneCall, href: "/hotlines", isActive: (path) => path === "/hotlines", urgent: true },
        {
            label: t.app.explore,
            Icon: Compass,
            href: "/explore/tourist-destinations",
            isActive: (path) => path.startsWith("/explore"),
        },
        { label: t.app.menu, Icon: LayoutGrid, onPress: openMenuSheet },
    ]

    return (
        <nav
            aria-label="App navigation"
            className="bottom-nav fixed inset-x-0 bottom-0 z-70 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur xl:hidden"
        >
            <ul className="mx-auto grid h-(--bottom-nav-height) max-w-2xl grid-cols-5">
                {tabs.map((tab) => {
                    const active = "href" in tab ? !menuOpen && tab.isActive(pathname) : menuOpen
                    const content = (
                        <>
                            <span
                                className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-200 ${
                                    active ? (tab.urgent ? "bg-red-100 text-bayan-red" : "bg-blue-100 text-bayan-blue") : tab.urgent ? "text-bayan-red" : "text-slate-600"
                                }`}
                            >
                                <tab.Icon className="h-5.5 w-5.5" strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                            </span>
                            <span
                                className={`max-w-full truncate px-1 text-[11px] leading-4 ${active ? "font-black text-bayan-ink" : "font-semibold text-slate-600"} ${
                                    tab.urgent ? "text-bayan-red!" : ""
                                }`}
                            >
                                {tab.label}
                            </span>
                        </>
                    )
                    const className = "tap-target flex h-full w-full flex-col items-center justify-center gap-1 select-none"

                    return (
                        <li key={tab.label} className="min-w-0">
                            {"href" in tab ? (
                                <Link to={tab.href} className={className} aria-current={active ? "page" : undefined}>
                                    {content}
                                </Link>
                            ) : (
                                <button type="button" className={className} aria-expanded={menuOpen} aria-haspopup="dialog" onClick={tab.onPress}>
                                    {content}
                                </button>
                            )}
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}

export default BottomNav
