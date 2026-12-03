import { Download, Share, SquarePlus, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useInstallPrompt } from "../../hooks/useInstallPrompt"
import { useLanguage } from "../../i18n/useLanguage"

/**
 * "Install app" button in the site header, so it is on every page. Shown only when this browser can
 * install the site (Chrome/Edge on Android and desktop) or on an iPhone/iPad, and gone once installed.
 * Chrome/Edge: opens the browser's install dialog. iPhone/iPad: Safari has no install dialog, so it
 * shows the Add to Home Screen steps.
 */
const InstallAppButton = () => {
    const install = useInstallPrompt()
    const { t } = useLanguage()
    const [showSteps, setShowSteps] = useState(false)

    if (install.mode === "none") return null

    const onClick = () => {
        if (install.mode === "prompt") void install.install()
        else setShowSteps(true)
    }

    return (
        <>
            <button
                type="button"
                onClick={onClick}
                title={t.app.installDescription}
                className="tap-target group relative inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-blue-200 bg-blue-50 py-1.5 pr-3.5 pl-1.5 max-[24rem]:pr-1.5 text-sm font-bold text-bayan-blue transition hover:bg-blue-100 active:bg-blue-200 xl:rounded-md xl:pr-3"
            >
                <span className="relative grid h-7 w-7 place-items-center rounded-full bg-bayan-blue text-white xl:rounded">
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {/* Pulsing dot: there's something new to try. */}
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bayan-gold opacity-75 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-bayan-gold ring-2 ring-blue-50" />
                    </span>
                </span>
                <span className="flex flex-col items-start leading-tight">
                    <span className="hidden text-[10px] font-black tracking-[0.12em] text-bayan-green uppercase sm:block">{t.app.appReady}</span>
                    <span className="max-[24rem]:sr-only">{t.app.installShort}</span>
                </span>
            </button>

            {/* Rendered on <body>: the header's backdrop blur would otherwise trap the fixed dialog inside it. */}
            {showSteps ? createPortal(<IosSteps onClose={() => setShowSteps(false)} />, document.body) : null}
        </>
    )
}

/** Add to Home Screen steps for Safari on iPhone and iPad. */
const IosSteps = ({ onClose }: { onClose: () => void }) => {
    const { t } = useLanguage()
    const closeButton = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        closeButton.current?.focus()
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [onClose])

    const icons = [null, <Share key="share" className="h-4 w-4" />, <SquarePlus key="add" className="h-4 w-4" />]

    return (
        <div className="fixed inset-0 z-90 flex items-end justify-center sm:items-center" role="presentation">
            <div className="sheet-scrim absolute inset-0 bg-bayan-ink/50" onClick={onClose} aria-hidden="true" />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={t.app.installApp}
                className="sheet-panel relative w-full max-w-md rounded-t-[28px] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:m-4 sm:rounded-[28px]"
            >
                <div className="flex items-start gap-3">
                    <img src="/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-black text-bayan-ink">{t.app.installApp}</h2>
                        <p className="mt-0.5 text-sm font-medium text-slate-600">{t.app.installDescription}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="tap-target -mt-1 -mr-1 grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-600 active:bg-slate-100"
                        aria-label={t.app.gotIt}
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <ol className="mt-4 grid gap-2">
                    {t.app.iosSteps.map((step, index) => (
                        <li key={step} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700">
                            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-bayan-blue text-xs font-black text-white">{index + 1}</span>
                            <span className="min-w-0 flex-1">{step}</span>
                            {icons[index] ? <span className="text-bayan-blue">{icons[index]}</span> : null}
                        </li>
                    ))}
                </ol>

                <button
                    ref={closeButton}
                    type="button"
                    onClick={onClose}
                    className="tap-target mt-4 w-full rounded-full bg-bayan-blue py-3 text-sm font-bold text-white active:bg-blue-700"
                >
                    {t.app.gotIt}
                </button>
            </div>
        </div>
    )
}

export default InstallAppButton
