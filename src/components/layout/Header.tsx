import QuickLinks from "../ui/QuickLinks"
import BottomHeader from "../ui/BotomHeader"

const Header = () => {
    return (
        // The website header. The installed app has its own top app bar instead (components/app/AppTopBar).
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur app:hidden">
            <div className="flag-ribbon h-1.5 w-full"></div>
            <QuickLinks />
            <BottomHeader />
        </header>
    )
}

export default Header