import streamDeck from "@elgato/streamdeck";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { EXPORT_ARTWORK_SCRIPT, runAppleScript } from "./applescript";
import type { Track } from "./parse";

const logger = streamDeck.logger.createScope("Artwork");

/** Taille (px) de la pochette envoyée au Stream Deck : l'emplacement dans l'info bar fait 46 px, ×2 pour la netteté. */
const SIZE = 96;

/**
 * Récupère la pochette d'une piste sous forme de data URL JPEG.
 *
 * 1. Pochette embarquée dans la piste (bibliothèque locale), exportée via AppleScript puis réduite avec `sips`.
 * 2. À défaut (titres Apple Music en streaming, pour lesquels AppleScript n'expose souvent pas la pochette),
 *    recherche sur l'API publique iTunes Search à partir de l'artiste, du titre et de l'album.
 *
 * Renvoie `undefined` si aucune pochette n'est trouvée.
 */
export async function fetchArtwork(track: Track): Promise<string | undefined> {
	try {
		const local = await fromMusicApp();
		if (local) return local;
	} catch (e) {
		logger.debug(`Pochette locale indisponible : ${String(e)}`);
	}

	try {
		return await fromItunesSearch(track);
	} catch (e) {
		logger.debug(`Recherche iTunes impossible : ${String(e)}`);
		return undefined;
	}
}

async function fromMusicApp(): Promise<string | undefined> {
	const dir = await mkdtemp(join(tmpdir(), "neomusic-"));
	try {
		const raw = join(dir, "artwork.raw");
		const jpg = join(dir, "artwork.jpg");
		const result = await runAppleScript(EXPORT_ARTWORK_SCRIPT, [raw]);
		if (result.trim() !== "ok") return undefined;

		await exec("/usr/bin/sips", ["-s", "format", "jpeg", "-Z", String(SIZE), raw, "--out", jpg]);
		const data = await readFile(jpg);
		return data.length > 0 ? `data:image/jpeg;base64,${data.toString("base64")}` : undefined;
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
}

type ItunesResult = { artworkUrl100?: string; artistName?: string; collectionName?: string };

async function fromItunesSearch(track: Track): Promise<string | undefined> {
	const term = [track.artist, track.name].filter(Boolean).join(" ");
	if (!term) return undefined;

	const url = new URL("https://itunes.apple.com/search");
	url.searchParams.set("term", term);
	url.searchParams.set("entity", "song");
	url.searchParams.set("limit", "5");

	const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
	if (!response.ok) return undefined;

	const { results = [] } = (await response.json()) as { results?: ItunesResult[] };
	const sameAlbum = results.find((r) => r.collectionName && r.collectionName === track.album);
	const artworkUrl = (sameAlbum ?? results[0])?.artworkUrl100;
	if (!artworkUrl) return undefined;

	const image = await fetch(artworkUrl.replace(/\/\d+x\d+bb\./, `/${SIZE}x${SIZE}bb.`), {
		signal: AbortSignal.timeout(5000),
	});
	if (!image.ok) return undefined;

	const type = image.headers.get("content-type") ?? "image/jpeg";
	const data = Buffer.from(await image.arrayBuffer());
	return `data:${type};base64,${data.toString("base64")}`;
}

function exec(file: string, args: string[]): Promise<void> {
	return new Promise((resolve, reject) => {
		execFile(file, args, { timeout: 5000 }, (error) => (error ? reject(error) : resolve()));
	});
}
