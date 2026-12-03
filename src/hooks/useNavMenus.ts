import { useLanguage } from "../i18n/useLanguage"
import { navMenuMeta } from "../lib/navMenus"

/** The site's navigation menus (Government, Services, Transparency, Explore) with labels in the current language. */
export function useNavMenus() {
    const { t } = useLanguage()
    return navMenuMeta.map((menu) => {
        const text = t.nav.menus[menu.id]
        return {
            ...menu,
            label: text.label,
            description: text.description,
            items: menu.items.map((item, index) => ({
                ...item,
                label: text.items[index].label,
                description: text.items[index].description,
            })),
        }
    })
}
