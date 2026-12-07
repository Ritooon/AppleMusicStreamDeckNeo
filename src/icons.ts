/**
 * Icônes SVG du plugin (source unique).
 *
 * - Les touches dynamiques (play/pause, favori, aléatoire, repeat, volume…) utilisent `keyImage()` à l'exécution.
 * - Les icônes statiques du manifeste (liste des actions, catégorie, image par défaut des touches) sont générées
 *   depuis ce même fichier par `scripts/generate-icons.ts`.
 *
 * Ce module ne doit importer aucun autre module : il est aussi chargé directement par Node (type stripping)
 * pour le script de génération et les tests.
 */

/** Couleur d'accent (violet NeoMusic). */
export const ACCENT = "#8b5cf6";
/** Seconde couleur du dégradé du logo (cyan). */
export const ACCENT_2 = "#22d3ee";
/** Couleur principale des pictogrammes. */
export const FOREGROUND = "#ffffff";
/** Couleur d'un état « désactivé » (aléatoire / repeat off). */
export const MUTED = "#6e6e73";
/** Fond des touches. */
export const BACKGROUND = "#1c1c1e";

/** Un pictogramme dessiné dans un repère 100 × 100, dans la couleur donnée. */
export type Glyph = (color: string) => string;

const stroke = (color: string, width = 8): string =>
	`fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;

export const glyphs = {
	play: (c) => `<path d="M30 16 L86 50 L30 84 Z" fill="${c}"/>`,
	pause: (c) =>
		`<rect x="22" y="16" width="20" height="68" rx="5" fill="${c}"/><rect x="58" y="16" width="20" height="68" rx="5" fill="${c}"/>`,
	next: (c: string): string =>
		`<path d="M10 22 L46 50 L10 78 Z M44 22 L80 50 L44 78 Z" fill="${c}"/><rect x="80" y="22" width="10" height="56" rx="3" fill="${c}"/>`,
	previous: (c: string): string => `<g transform="translate(100 0) scale(-1 1)">${glyphs.next(c)}</g>`,
	heart: (c) =>
		`<path d="M50 86 C20 64 8 48 8 32 C8 18 19 10 30 10 C39 10 46 15 50 22 C54 15 61 10 70 10 C81 10 92 18 92 32 C92 48 80 64 50 86 Z" ${stroke(c, 7)}/>`,
	heartFilled: (c) =>
		`<path d="M50 86 C20 64 8 48 8 32 C8 18 19 10 30 10 C39 10 46 15 50 22 C54 15 61 10 70 10 C81 10 92 18 92 32 C92 48 80 64 50 86 Z" fill="${c}" ${stroke(c, 7).replace('fill="none" ', "")}/>`,
	volumeUp: (c) =>
		`<path d="M6 38 H24 L46 18 V82 L24 62 H6 Z" fill="${c}"/><path d="M60 50 H92 M76 34 V66" ${stroke(c, 9)}/>`,
	volumeDown: (c) => `<path d="M6 38 H24 L46 18 V82 L24 62 H6 Z" fill="${c}"/><path d="M60 50 H92" ${stroke(c, 9)}/>`,
	shuffle: (c) =>
		`<path d="M8 30 H26 C48 30 52 70 74 70 H88 M8 70 H26 C48 70 52 30 74 30 H88 M78 18 L90 30 L78 42 M78 58 L90 70 L78 82" ${stroke(c)}/>`,
	repeat: (c: string): string =>
		`<path d="M16 54 V42 C16 33 23 26 32 26 H82 M70 14 L82 26 L70 38 M84 46 V58 C84 67 77 74 68 74 H18 M30 62 L18 74 L30 86" ${stroke(c)}/>`,
	repeatOne: (c: string): string =>
		`${glyphs.repeat(c)}<circle cx="50" cy="50" r="14" fill="${c}"/><path d="M46 45 L51 42 V58" fill="none" stroke="${BACKGROUND}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
	playlist: (c) =>
		`<path d="M8 22 H60 M8 42 H60 M8 62 H40" ${stroke(c)}/><path d="M74 28 V72 M74 28 L92 22" ${stroke(c, 7)}/><circle cx="64" cy="74" r="11" fill="${c}"/>`,
	/** Égaliseur : pictogramme du logo NeoMusic. */
	bars: (c) =>
		[
			[8, 32],
			[27, 56],
			[46, 80],
			[65, 50],
			[84, 26],
		]
			.map(([x, h]) => `<rect x="${x}" y="${50 - h / 2}" width="12" height="${h}" rx="6" fill="${c}"/>`)
			.join(""),
	note: (c) =>
		`<path d="M38 72 V22 L82 12 V62" ${stroke(c, 7)}/><circle cx="28" cy="74" r="12" fill="${c}"/><circle cx="72" cy="64" r="12" fill="${c}"/>`,
} satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof glyphs;

const svg = (size: number, body: string): string =>
	`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;

/**
 * Image d'une touche (144 × 144) : pictogramme centré sur fond sombre, avec un libellé optionnel sous le pictogramme.
 */
export function keyImage(glyph: GlyphName, color: string = FOREGROUND, label?: string): string {
	const scale = label ? 0.72 : 0.8;
	const size = 100 * scale;
	const x = (144 - size) / 2;
	const y = label ? 16 : (144 - size) / 2;
	const text = label
		? `<text x="72" y="130" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="bold" fill="${FOREGROUND}">${escapeXml(label)}</text>`
		: "";
	return svg(
		144,
		`<rect width="144" height="144" fill="${BACKGROUND}"/><g transform="translate(${x} ${y}) scale(${scale})">${glyphs[glyph](color)}</g>${text}`,
	);
}

/**
 * Icône monochrome (blanc sur fond transparent) attendue par Stream Deck pour la liste des actions et la catégorie.
 */
export function listIcon(glyph: GlyphName, size: number): string {
	const scale = size / 100;
	return svg(size, `<g transform="scale(${scale})">${glyphs[glyph](FOREGROUND)}</g>`);
}

/**
 * Logo NeoMusic : égaliseur blanc sur un carré arrondi en dégradé violet → cyan.
 * @param radius Rayon des coins, en proportion de la taille (0 pour un carré).
 */
export function logoSvg(size: number, radius = 0.22): string {
	return svg(
		size,
		`<defs><linearGradient id="nm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ACCENT}"/><stop offset="1" stop-color="${ACCENT_2}"/></linearGradient></defs>` +
			`<rect width="${size}" height="${size}" rx="${size * radius}" fill="url(#nm)"/>` +
			`<g transform="translate(${size * 0.2} ${size * 0.2}) scale(${size * 0.006})">${glyphs.bars(FOREGROUND)}</g>`,
	);
}

/** Pochette de remplacement pour l'info bar (pas de pochette disponible / Music fermé). */
export function artworkPlaceholder(): string {
	return logoSvg(46, 0.14);
}

/** Convertit un SVG en data URL utilisable par `setImage` / un item `pixmap`. */
export function svgDataUrl(content: string): string {
	return `data:image/svg+xml;base64,${Buffer.from(content, "utf8").toString("base64")}`;
}

function escapeXml(value: string): string {
	return value.replace(/[<>&"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}
