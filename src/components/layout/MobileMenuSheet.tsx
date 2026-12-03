import { ChevronRight, Download, MapPinned, PhoneCall, Share, Store, X } from "lucide-react"
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react"
import { useNavigate } from "react-router"
import { useBusinessDirectoryStatus } from "../../hooks/useBusinessDirectory"
import { useInstallPrompt } from "../../hooks/useInstallPrompt"
import { useIssueReporting } from "../../hooks/useIssueReporting"
import { useNavMenus } from "../../hooks/useNavMenus"
import { businessDirectoryCopy } from "../../i18n/businessDirectory"
import { useLanguage } from "../../i18n/useLanguage"
import { closeMenuSheet, closeMenuSheetForNavigation, useMenuSheetOpen } from "../../lib/menuSheet"
import { SECTION_ACCENTS } from "../../lib/sectionAccents"

type RowProps = {
    href: string
    icon: ReactNode
    iconClass: string
    label: string
    description?: string
    onNavigate: (href: string) => (event: MouseEvent<HTMLAnchorElement>) => void
}

const Row = ({ href, icon, iconClass, label, description, onNavigate }: RowProps) => (
    <a href={href} onClick={onNavigate(href)} className="tap-target flex items-center gap-3 rounded-2xl px-3 py-2.5 active:bg-slate-100">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${iconClass}`}>{icon}</span>
        <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold leading-5 text-bayan-ink">{label}</span>
            {description ? <span className="mt-0.5 block truncate text-xs font-medium text-slate-500">{description}</span> : null}
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
    </a>
)

/**
 * The full site menu on phones and tablets, as an Android-style bottom sheet. Opened from the bottom
 * navigation's Menu tab; closed by the X, a tap on the dimmed page, Escape, or the phone's Back button.
 */
const MobileMenuSheet = () => {
    const open = useMenuSheetOpen()
    const navigate = useNavigate()
    const { lang, setLang, t } = useLanguage()
    const navMenus = useNavMenus()
    const install = useInstallPrompt()
    const { state: reportingState } = useIssueReporting()
    const { enabled: directoryOpen } = useBusinessDirectoryStatus()
    const closeButton = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) return
        const previousFocus = document.activeElement as HTMLElement | null
        closeButton.current?.focus({ preventScroll: true })
        document.documentElement.classList.add("sheet-open")
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") closeMenuSheet()
        }
        window.addEventListener("keydown", onKey)
        return () => {
            document.documentElement.classList.remove("sheet-open")
            window.removeEventListener("keydown", onKey)
            previousFocus?.focus?.({ preventScroll: true })
        }
    }, [open])

    if (!open) return null

    const go = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
        // Let new-tab clicks through untouched.
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
        event.preventDefault()
        navigate(href, { replace: closeMenuSheetForNavigation() })
    }

    return (
        <div className="fixed inset-0 z-80 xl:hidden" role="presentation">
            <div className="sheet-scrim absolute inset-0 bg-bayan-ink/50" onClick={closeMenuSheet} aria-hidden="true" />

            <div
                role="dialog"
                aria-modal="true"
                aria-label={t.app.menu}
                className="sheet-panel absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] max-w-2xl flex-col rounded-t-[28px] bg-white shadow-2xl"
            >
                <div className="flex justify-center pt-3 pb-1" aria-hidden="true">
                    <span className="h-1 w-8 rounded-full bg-slate-300" />
                </div>

                <div className="flex items-center justify-between gap-3 px-5 pb-2">
                    <h2 className="text-lg font-black text-bayan-ink">{t.app.menu}</h2>
                    <button
                        ref={closeButton}
                        type="button"
                        onClick={closeMenuSheet}
                        className="tap-target grid h-10 w-10 place-items-center rounded-full text-slate-600 active:bg-slate-100"
                        aria-label={t.app.closeMenu}
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                    {/* Language */}
                    <div className="mx-2 mb-3 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-3 py-2.5">
                        <span className="text-sm font-bold text-slate-600">{t.app.language}</span>
                        <div className="inline-flex rounded-full bg-white p-1 ring-1 ring-slate-200" role="group" aria-label={t.app.language}>
                            {(["en", "tl"] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    aria-pressed={lang === code}
                                    onClick={() => setLang(code)}
                                    className={`tap-target rounded-full px-4 py-1.5 text-xs font-black transition ${
                                        lang === code ? "bg-bayan-blue text-white" : "text-slate-600"
                                    }`}
                                >
                                    {code === "en" ? "English" : "Tagalog"}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Install */}
                    {install.mode !== "none" ? (
                        <div className="mx-2 mb-3 flex items-center gap-3 rounded-2xl bg-blue-50 p-3 ring-1 ring-blue-100">
                            <img src="/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-black text-bayan-ink">{t.app.installApp}</p>
                                <p className="mt-0.5 text-xs font-medium leading-4 text-slate-600">
                                    {install.mode === "ios" ? (
                                        <>
                                            <Share className="mr-1 inline h-3.5 w-3.5 align-[-2px]" aria-hidden="true" />
                                            {t.app.iosInstallHint}
                                        </>
                                    ) : (
                                        t.app.installDescription
                                    )}
                                </p>
                            </div>
                            {install.mode === "prompt" ? (
                                <button
                                    type="button"
                                    onClick={() => void install.install()}
                                    className="tap-target inline-flex shrink-0 items-center gap-1.5 rounded-full bg-bayan-blue px-4 py-2 text-sm font-bold text-white active:bg-blue-700"
                                >
                                    <Download className="h-4 w-4" aria-hidden="true" />
                                    Install
                                </button>
                            ) : null}
                        </div>
                    ) : null}

                    {/* Quick actions */}
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
                        <Row onNavigate={go} href="/hotlines" icon={<PhoneCall className="h-5 w-5" />} iconClass="bg-red-50 text-bayan-red" label={t.nav.hotlines} />
                        {reportingState === "enabled" ? (
                            <Row onNavigate={go} href="/community/report" icon={<MapPinned className="h-5 w-5" />} iconClass="bg-blue-50 text-bayan-blue" label={t.nav.report} />
                        ) : null}
                        {directoryOpen ? (
                            <Row
                                onNavigate={go}
                                href="/community/businesses"
                                icon={<Store className="h-5 w-5" />}
                                iconClass="bg-emerald-50 text-bayan-green"
                                label={businessDirectoryCopy[lang].directory.breadcrumb}
                            />
                        ) : null}
                    </div>

                    {navMenus.map((menu) => (
                        <section key={menu.id} className="mt-4" aria-label={menu.label}>
                            <h3 className={`px-3 pb-1 text-xs font-black uppercase tracking-[0.14em] ${SECTION_ACCENTS[menu.id].text}`}>{menu.label}</h3>
                            <div className="grid grid-cols-[minmax(0,1fr)] gap-1">
                                {menu.items.map(({ label, href, description, Icon, color }) => (
                                    <Row key={href} onNavigate={go} href={href} icon={<Icon className="h-5 w-5" />} iconClass={color} label={label} description={description} />
                                ))}
                            </div>
                        </section>
                    ))}

                    {/* The app has no website footer; its credits live here. */}
                    <div className="mx-3 mt-6 border-t border-slate-100 pt-4 text-xs leading-5 font-medium text-slate-500">
                        <p>{t.footer.copyright}</p>
                        <p className="mt-1">{t.footer.version}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MobileMenuSheet
