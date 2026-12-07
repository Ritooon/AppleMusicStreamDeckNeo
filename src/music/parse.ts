/**
 * Analyse des sorties AppleScript et mise en forme pour l'affichage.
 *
 * Module « feuille » (aucun import) : il est testé directement avec `node --test`.
 */

/** Séparateur de champs utilisé dans les sorties AppleScript (ASCII 30, « record separator »). */
export const FIELD_SEPARATOR = "\u001e";
/** Séparateur de lignes utilisé dans les listes (ASCII 31, « unit separator »). */
export const ITEM_SEPARATOR = "\u001f";

export type PlayerState = "playing" | "paused" | "stopped";
export type RepeatMode = "off" | "all" | "one";

export type Track = {
	/** Identifiant stable de la piste (persistent ID), ou nom + artiste à défaut. */
	id: string;
	name: string;
	artist: string;
	album: string;
	/** Durée en secondes (0 si inconnue, ex. radio). */
	duration: number;
	favorited: boolean;
};

export type MusicStatus = {
	/** `false` quand l'app Music n'est pas lancée. */
	running: boolean;
	state: PlayerState;
	shuffle: boolean;
	repeat: RepeatMode;
	/** Volume de l'app Music, 0–100. */
	volume: number;
	/** Position de lecture en secondes. */
	position: number;
	track?: Track;
};

export const NOT_RUNNING: MusicStatus = Object.freeze({
	running: false,
	state: "stopped",
	shuffle: false,
	repeat: "off",
	volume: 0,
	position: 0,
}) as MusicStatus;

/**
 * Convertit un nombre renvoyé par AppleScript ; selon la langue du Mac, le séparateur décimal peut être une virgule.
 */
export function parseNumber(raw: string | undefined): number {
	if (!raw) return 0;
	const value = Number.parseFloat(raw.trim().replace(",", "."));
	return Number.isFinite(value) ? value : 0;
}

function parseState(raw: string): PlayerState {
	switch (raw.trim()) {
		case "playing":
		case "fast forwarding":
		case "rewinding":
			return "playing";
		case "paused":
			return "paused";
		default:
			return "stopped";
	}
}

export function parseRepeat(raw: string | undefined): RepeatMode {
	const value = raw?.trim();
	return value === "all" || value === "one" ? value : "off";
}

/**
 * Analyse la sortie du script d'état (voir `STATUS_SCRIPT`).
 * Format : `ok␞state␞shuffle␞repeat␞volume␞position␞id␞name␞artist␞album␞duration␞favorited`, ou `not_running`.
 */
export function parseStatus(output: string): MusicStatus {
	const fields = output.replace(/\r?\n$/, "").split(FIELD_SEPARATOR);
	if (fields[0] !== "ok") return NOT_RUNNING;

	const [, state, shuffle, repeat, volume, position, id, name, artist, album, duration, favorited] = fields;
	const status: MusicStatus = {
		running: true,
		state: parseState(state ?? ""),
		shuffle: shuffle?.trim() === "true",
		repeat: parseRepeat(repeat),
		volume: Math.round(parseNumber(volume)),
		position: parseNumber(position),
	};

	if (name) {
		status.track = {
			id: id || `${name}|${artist ?? ""}`,
			name,
			artist: artist ?? "",
			album: album ?? "",
			duration: parseNumber(duration),
			favorited: favorited?.trim() === "true",
		};
	}

	return status;
}

export type Playlist = { id: string; name: string };

/** Analyse la liste des playlists : `id␞nom␟id␞nom␟…`. Les doublons d'identifiant sont ignorés. */
export function parsePlaylists(output: string): Playlist[] {
	const seen = new Set<string>();
	const playlists: Playlist[] = [];
	for (const line of output.replace(/\r?\n$/, "").split(ITEM_SEPARATOR)) {
		const [id, name] = line.split(FIELD_SEPARATOR);
		if (!id || !name || seen.has(id)) continue;
		seen.add(id);
		playlists.push({ id, name });
	}
	return playlists;
}

/** Formate une durée en `m:ss` (ou `h:mm:ss`). */
export function formatTime(seconds: number): string {
	const total = Math.max(0, Math.floor(seconds));
	const h = Math.floor(total / 3600);
	const m = Math.floor((total % 3600) / 60);
	const s = total % 60;
	const ss = String(s).padStart(2, "0");
	return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** Progression de lecture en pourcentage (0–100). */
export function progressPercent(position: number, duration: number): number {
	if (!(duration > 0)) return 0;
	return Math.min(100, Math.max(0, Math.round((position / duration) * 100)));
}

/** Mode repeat suivant, dans l'ordre de l'app Music : off → all → one → off. */
export function nextRepeat(mode: RepeatMode): RepeatMode {
	return mode === "off" ? "all" : mode === "all" ? "one" : "off";
}

/** Borne un volume entre 0 et 100. */
export function clampVolume(value: number): number {
	return Math.min(100, Math.max(0, Math.round(value)));
}
