/**
 * Génère les visuels Marketplace (vignette 1920 × 960, galerie 1920 × 960, icône 288 × 288) dans `marketplace/`,
 * ainsi que l'icône du plugin (imgs/plugin/marketplace*.png, 256 et 512 px).
 * Nécessite Playwright (non inclus dans les dépendances) :
 *   npm i -D playwright && npx playwright install chromium
 *   node --experimental-strip-types scripts/render-marketplace.ts
 */
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { ACCENT, ACCENT_2, FOREGROUND, type GlyphName, keyImage, logoSvg, MUTED } from "../src/icons.ts";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? "playwright");

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "marketplace");
mkdirSync(out, { recursive: true });

const FONT = `-apple-system, 'SF Pro Display', 'Helvetica Neue', Helvetica, Arial, sans-serif`;

/** Pochette de démonstration (abstraite, originale). */
const demoArtwork = (size: number): string => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
	<defs>
		<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5f6d"/><stop offset="1" stop-color="#3a1c71"/></linearGradient>
		<radialGradient id="s" cx="0.7" cy="0.3" r="0.6"><stop offset="0" stop-color="#ffc371" stop-opacity="0.9"/><stop offset="1" stop-color="#ffc371" stop-opacity="0"/></radialGradient>
	</defs>
	<rect width="100" height="100" fill="url(#g)"/><rect width="100" height="100" fill="url(#s)"/>
	<path d="M0 78 Q25 60 50 74 T100 66 V100 H0 Z" fill="#14081f" opacity="0.85"/>
	<circle cx="68" cy="34" r="12" fill="#fff3d6" opacity="0.9"/>
</svg>`;

const key = (glyph: GlyphName, color?: string, label?: string, size = 150): string =>
	`<div class="key" style="width:${size}px;height:${size}px">${keyImage(glyph, color, label).replace('width="144" height="144"', `width="${size}" height="${size}"`)}</div>`;

/** Info bar Neo reproduisant le layout du plugin (232 × 50), à l'échelle `s`. */
const infobar = (s: number): string => `
<div class="infobar" style="width:${232 * s}px;height:${50 * s}px">
	<div style="position:absolute;left:${2 * s}px;top:${2 * s}px;width:${46 * s}px;height:${46 * s}px;border-radius:${3 * s}px;overflow:hidden">${demoArtwork(46 * s)}</div>
	<div style="position:absolute;left:${56 * s}px;top:${1 * s}px;width:${174 * s}px;height:${18 * s}px;font:600 ${15 * s}px/${18 * s}px ${FONT};color:#fff;white-space:nowrap;overflow:hidden">Midnight Drive</div>
	<div style="position:absolute;left:${56 * s}px;top:${20 * s}px;width:${174 * s}px;height:${14 * s}px;font:400 ${12 * s}px/${14 * s}px ${FONT};color:#b0b0b5;white-space:nowrap;overflow:hidden">Neon Avenue — Afterglow</div>
	<div style="position:absolute;left:${56 * s}px;top:${39 * s}px;width:${100 * s}px;height:${6 * s}px;background:#3a3a3c"><div style="width:38%;height:100%;background:${ACCENT}"></div></div>
	<div style="position:absolute;left:${160 * s}px;top:${35 * s}px;width:${70 * s}px;height:${14 * s}px;font:400 ${10 * s}px/${14 * s}px ${FONT};color:#b0b0b5;text-align:right">1:27 / 3:48</div>
</div>`;

/** Stream Deck Neo stylisé : 2 × 4 touches, info bar et touches tactiles. */
const neo = (keySize = 150): string => {
	const gap = keySize * 0.16;
	const keys = [
		key("previous", undefined, undefined, keySize),
		key("pause", undefined, undefined, keySize),
		key("next", undefined, undefined, keySize),
		key("heartFilled", ACCENT, undefined, keySize),
		key("volumeDown", FOREGROUND, "45%", keySize),
		key("volumeUp", FOREGROUND, "45%", keySize),
		key("shuffle", ACCENT, undefined, keySize),
		key("playlist", ACCENT, "Chill", keySize),
	].join("");
	const width = 4 * keySize + 3 * gap;
	const scale = (width * 0.62) / 232;
	return `
<div class="neo" style="padding:${gap * 1.6}px">
	<div style="display:grid;grid-template-columns:repeat(4,${keySize}px);gap:${gap}px">${keys}</div>
	<div style="display:flex;align-items:center;justify-content:space-between;margin-top:${gap * 1.4}px;width:${width}px">
		<div class="touch"></div>${infobar(scale)}<div class="touch"></div>
	</div>
</div>`;
};

const page = (body: string, width = 1920, height = 960): string => `<!doctype html><html><head><meta charset="utf-8"><style>
	* { box-sizing: border-box; margin: 0; }
	body { width:${width}px; height:${height}px; overflow:hidden; font-family:${FONT}; color:#fff;
		background: radial-gradient(1200px 700px at 78% 40%, #2a1a5e 0%, rgba(42,26,94,0) 70%), linear-gradient(135deg, #141416 0%, #1c1c1e 100%); }
	.key { border-radius: 18%; overflow: hidden; box-shadow: 0 6px 18px rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,255,255,.06); }
	.key svg { display:block }
	.neo { background: linear-gradient(180deg,#2b2b2e,#18181a); border-radius: 48px; box-shadow: 0 40px 80px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.08); display:inline-block }
	.infobar { position: relative; background:#000; border-radius: 10px; overflow:hidden; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08) }
	.touch { width: 46px; height: 10px; border-radius: 6px; background: linear-gradient(90deg, ${ACCENT}, ${ACCENT_2}); opacity:.85 }
	h1 { font-size: 128px; font-weight: 800; letter-spacing: -3px }
	h2 { font-size: 64px; font-weight: 800; letter-spacing: -1px; line-height: 1.1 }
	p { font-size: 34px; color:#c7c7cc; line-height: 1.35 }
	.tag { display:inline-block; font-size: 26px; padding: 10px 22px; border-radius: 999px; background: rgba(255,255,255,.08); color:#e5e5ea; margin: 0 12px 12px 0 }
	.caption { font-size: 26px; color:#c7c7cc; text-align:center; margin-top: 16px }
</style></head><body>${body}</body></html>`;


const shots: Record<string, string> = {
	"thumbnail.png": page(`
		<div style="position:absolute;left:130px;top:250px;width:760px">
			${logoSvg(150)}
			<h1 style="margin-top:40px">NeoMusic</h1>
			<p style="margin-top:18px">Control your music from Stream Deck Neo — with now playing on the Infobar.</p>
		</div>
		<div style="position:absolute;right:120px;top:150px">${neo(132)}</div>`),

	"gallery-1-controls.png": page(`
		<div style="position:absolute;left:130px;top:170px;width:700px">
			<h2>Every control,<br>one press away</h2>
			<p style="margin-top:30px">Play / Pause, Next, Previous, Favorite, Volume, Shuffle, Repeat and one-press Playlists.</p>
			<div style="margin-top:40px">
				<span class="tag">Play / Pause</span><span class="tag">Next</span><span class="tag">Previous</span><span class="tag">Favorite</span>
				<span class="tag">Volume + / −</span><span class="tag">Shuffle</span><span class="tag">Repeat</span><span class="tag">Playlist</span>
			</div>
		</div>
		<div style="position:absolute;right:110px;top:140px">${neo(140)}</div>`),

	"gallery-2-infobar.png": page(`
		<div style="position:absolute;left:0;right:0;top:120px;text-align:center">
			<h2>Now playing on the Infobar</h2>
			<p style="margin-top:20px">Artwork, track, artist and album, progress bar and time — updated every second.</p>
		</div>
		<div style="position:absolute;left:${(1920 - 232 * 5.5) / 2}px;top:420px">${infobar(5.5)}</div>`),

	"gallery-3-states.png": page(`
		<div style="position:absolute;left:0;right:0;top:110px;text-align:center">
			<h2>Keys that show the current state</h2>
			<p style="margin-top:20px">Play or pause, favorite, shuffle and repeat modes, volume level, playlist name.</p>
		</div>
		<div style="position:absolute;left:0;right:0;top:400px;display:flex;justify-content:center;gap:44px">
			${[
				[key("play", undefined, undefined, 170), "Paused"],
				[key("pause", undefined, undefined, 170), "Playing"],
				[key("heartFilled", ACCENT, undefined, 170), "Favorite"],
				[key("shuffle", MUTED, undefined, 170), "Shuffle off"],
				[key("repeat", ACCENT, undefined, 170), "Repeat all"],
				[key("repeatOne", ACCENT, undefined, 170), "Repeat one"],
				[key("volumeUp", FOREGROUND, "45%", 170), "Volume"],
			]
				.map(([k, c]) => `<div>${k}<div class="caption">${c}</div></div>`)
				.join("")}
		</div>`),

	"app-icon.png": `<!doctype html><html><body style="margin:0">${logoSvg(288, 0)}</body></html>`,
	"../com.ritooon.neomusic.sdPlugin/imgs/plugin/marketplace.png": `<!doctype html><html><body style="margin:0">${logoSvg(256)}</body></html>`,
	"../com.ritooon.neomusic.sdPlugin/imgs/plugin/marketplace@2x.png": `<!doctype html><html><body style="margin:0">${logoSvg(512)}</body></html>`,
};

const browser = await chromium.launch();
const tab = await browser.newPage();
for (const [file, html] of Object.entries(shots)) {
	const square = file === "app-icon.png" ? 288 : file.endsWith("@2x.png") ? 512 : file.endsWith("marketplace.png") ? 256 : 0;
	const size = square ? { width: square, height: square } : { width: 1920, height: 960 };
	await tab.setViewportSize(size);
	await tab.setContent(html);
	await tab.screenshot({ path: join(out, file), clip: { x: 0, y: 0, ...size }, omitBackground: true });
	console.log(`marketplace/${file}`);
}
await browser.close();
