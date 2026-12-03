// Builds public/icon-maskable-512.png from public/icon.svg for the web app manifest.
//
// Android crops a "maskable" icon to the phone's own shape (circle, squircle, rounded square), so the icon
// has to fill the whole square and keep everything important inside the middle 80%. icon.svg has rounded
// transparent corners and its star sits near the top edge, so here the background runs edge to edge and
// the artwork is scaled down to fit the safe zone.
import sharp from "sharp"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const SIZE = 512
const ARTWORK_SCALE = 0.8

const source = await readFile(path.join(ROOT, "public/icon.svg"), "utf8")
const maskable = source
    // Square background, no rounded corners.
    .replace(/<rect([^>]*?)\s+rx="\d+"/, "<rect$1")
    // Shrink the outline and star around the center.
    .replace(/(<path[\s\S]*<\/svg>)/, (artwork) => {
        const offset = (512 * (1 - ARTWORK_SCALE)) / 2
        return `<g transform="translate(${offset} ${offset}) scale(${ARTWORK_SCALE})">${artwork.replace("</svg>", "")}</g></svg>`
    })

await sharp(Buffer.from(maskable)).resize(SIZE, SIZE).png({ compressionLevel: 9 }).toFile(path.join(ROOT, "public/icon-maskable-512.png"))
console.log("Wrote public/icon-maskable-512.png")
