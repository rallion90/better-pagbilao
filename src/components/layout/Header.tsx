import QuickLinks from "../ui/QuickLinks"
import BottomHeader from "../ui/BotomHeader"

const Header = () => {
    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
            <div className="flag-ribbon h-1.5 w-full"></div>
            {/* In the installed app on a phone, the bottom navigation's Hotlines tab stands in for the scrolling contacts bar. */}
            <div className="standalone:max-xl:hidden">
                <QuickLinks />
            </div>
            <BottomHeader />
        </header>
    )
}

export default Header