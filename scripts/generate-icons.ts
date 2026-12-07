/**
 * Génère les icônes statiques (SVG) déclarées dans le manifeste à partir de `src/icons.ts`.
 * Usage : `npm run icons` (Node ≥ 22.6, type stripping).
 *
 * L'icône du plugin (imgs/plugin/marketplace*.png) doit être en PNG : elle est versionnée telle quelle.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ACCENT, type GlyphName, keyImage, listIcon, MUTED } from "../src/icons.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "com.ritooon.neomusic.sdPlugin", "imgs");

function write(relative: string, content: string): void {
	const file = join(root, relative);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, content);
}

/** Action → [pictogramme de la liste des actions, pictogramme de la touche par défaut, couleur]. */
const actions: Record<string, [GlyphName, GlyphName, string?]> = {
	"play-pause": ["play", "play"],
	next: ["next", "next"],
	previous: ["previous", "previous"],
	favorite: ["heart", "heart"],
	"volume-up": ["volumeUp", "volumeUp"],
	"volume-down": ["volumeDown", "volumeDown"],
	shuffle: ["shuffle", "shuffle", MUTED],
	repeat: ["repeat", "repeat", MUTED],
	playlist: ["playlist", "playlist", ACCENT],
	"now-playing": ["bars", "bars", ACCENT],
};

write("plugin/category-icon.svg", listIcon("bars", 28));
for (const [name, [listGlyph, keyGlyph, color]] of Object.entries(actions)) {
	write(`actions/${name}/icon.svg`, listIcon(listGlyph, 20));
	write(`actions/${name}/key.svg`, keyImage(keyGlyph, color));
}

console.log(`Icônes générées dans ${root}`);
