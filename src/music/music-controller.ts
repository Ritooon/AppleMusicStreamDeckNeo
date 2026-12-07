import streamDeck from "@elgato/streamdeck";

import {
	LIST_PLAYLISTS_SCRIPT,
	MUSIC_VOLUME_SCRIPT,
	NEXT_SCRIPT,
	PLAY_PAUSE_SCRIPT,
	PLAY_PLAYLIST_SCRIPT,
	PREVIOUS_SCRIPT,
	runAppleScript,
	SET_REPEAT_SCRIPT,
	STATUS_SCRIPT,
	SYSTEM_VOLUME_GET_SCRIPT,
	SYSTEM_VOLUME_SCRIPT,
	TOGGLE_FAVORITE_SCRIPT,
	TOGGLE_SHUFFLE_SCRIPT,
} from "./applescript";
import { fetchArtwork } from "./artwork";
import { clampVolume, type MusicStatus, nextRepeat, NOT_RUNNING, parseNumber, parsePlaylists, parseStatus, type Playlist } from "./parse";

const logger = streamDeck.logger.createScope("Music");

/** Intervalle d'interrogation de l'app Music (ms). */
const POLL_INTERVAL = 1000;

export type MusicSnapshot = MusicStatus & {
	/** Pochette de la piste courante (data URL), si disponible. */
	artwork?: string;
	/** Volume de sortie du Mac (0–100), mis à jour seulement si une touche volume « système » est visible. */
	systemVolume?: number;
	/** Erreur de la dernière lecture d'état (ex. accès à Music refusé par macOS). */
	error?: MusicError;
};

/** `permission` : macOS refuse à Stream Deck le contrôle de Music (réglage Automatisation). */
export type MusicError = "permission" | "other";

type Listener = (snapshot: MusicSnapshot) => void;

/**
 * Point d'accès unique à l'app Music.
 *
 * - Interroge l'état du lecteur toutes les secondes, uniquement tant qu'au moins une action est visible.
 * - Notifie les actions abonnées à chaque changement.
 * - Expose les commandes (lecture, favoris, volume…) et rafraîchit l'état juste après chacune.
 */
class MusicController {
	#snapshot: MusicSnapshot = { ...NOT_RUNNING };
	#listeners = new Set<Listener>();
	/** Contextes d'actions visibles ; l'interrogation s'arrête quand il n'y en a plus. */
	#visible = new Set<string>();
	/** Contextes visibles ayant besoin du volume système. */
	#systemVolumeConsumers = new Set<string>();
	#timer: NodeJS.Timeout | undefined;
	#polling = false;
	#artworkTrackId: string | undefined;
	#artworkCache = new Map<string, string | undefined>();
	#playlists: Playlist[] | undefined;

	get snapshot(): MusicSnapshot {
		return this.#snapshot;
	}

	subscribe(listener: Listener): () => void {
		this.#listeners.add(listener);
		return () => this.#listeners.delete(listener);
	}

	/** Signale qu'une action est visible (démarre l'interrogation si besoin). */
	retain(context: string, options: { systemVolume?: boolean } = {}): void {
		this.#visible.add(context);
		if (options.systemVolume) this.#systemVolumeConsumers.add(context);
		else this.#systemVolumeConsumers.delete(context);

		if (!this.#timer) {
			this.#timer = setInterval(() => void this.refresh(), POLL_INTERVAL);
			void this.refresh();
		}
	}

	/** Signale qu'une action n'est plus visible. */
	release(context: string): void {
		this.#visible.delete(context);
		this.#systemVolumeConsumers.delete(context);
		if (this.#visible.size === 0 && this.#timer) {
			clearInterval(this.#timer);
			this.#timer = undefined;
		}
	}

	/** Interroge l'app Music et notifie les abonnés. */
	async refresh(): Promise<void> {
		if (this.#polling) return;
		this.#polling = true;
		try {
			let status: MusicStatus;
			let error: MusicError | undefined;
			try {
				// Délai large : au premier appel, macOS affiche la demande d'autorisation « Automatisation ».
				status = parseStatus(await runAppleScript(STATUS_SCRIPT, [], 30000));
			} catch (e) {
				logger.error(`Lecture de l'état impossible : ${String(e)}`);
				status = { ...NOT_RUNNING };
				error = isPermissionError(e) ? "permission" : "other";
			}

			const next: MusicSnapshot = { ...status, error };
			if (this.#systemVolumeConsumers.size > 0) {
				try {
					next.systemVolume = clampVolume(parseNumber(await runAppleScript(SYSTEM_VOLUME_GET_SCRIPT)));
				} catch (e) {
					logger.warn(`Lecture du volume système impossible : ${String(e)}`);
				}
			}

			next.artwork = status.track ? this.#artworkCache.get(status.track.id) : undefined;
			this.#publish(next);

			if (status.track && !this.#artworkCache.has(status.track.id) && this.#artworkTrackId !== status.track.id) {
				void this.#loadArtwork(status.track);
			}
		} finally {
			this.#polling = false;
		}
	}

	async #loadArtwork(track: NonNullable<MusicStatus["track"]>): Promise<void> {
		this.#artworkTrackId = track.id;
		const artwork = await fetchArtwork(track);
		// Petit cache LRU pour éviter de re-télécharger en cas d'aller-retour entre deux pistes.
		this.#artworkCache.set(track.id, artwork);
		if (this.#artworkCache.size > 20) {
			this.#artworkCache.delete(this.#artworkCache.keys().next().value!);
		}
		this.#artworkTrackId = undefined;
		if (this.#snapshot.track?.id === track.id) {
			this.#publish({ ...this.#snapshot, artwork });
		}
	}

	#publish(snapshot: MusicSnapshot): void {
		this.#snapshot = snapshot;
		for (const listener of this.#listeners) {
			try {
				listener(snapshot);
			} catch (e) {
				logger.error(`Erreur d'un abonné : ${String(e)}`);
			}
		}
	}

	/** Exécute une commande puis rafraîchit immédiatement l'état. */
	async #command(script: string, args: string[] = []): Promise<string> {
		try {
			return await runAppleScript(script, args);
		} finally {
			// Laisse à Music le temps d'appliquer la commande avant de relire l'état.
			setTimeout(() => void this.refresh(), 150);
		}
	}

	playPause(): Promise<string> {
		return this.#command(PLAY_PAUSE_SCRIPT);
	}

	next(): Promise<string> {
		return this.#command(NEXT_SCRIPT);
	}

	previous(): Promise<string> {
		return this.#command(PREVIOUS_SCRIPT);
	}

	toggleFavorite(): Promise<string> {
		return this.#command(TOGGLE_FAVORITE_SCRIPT);
	}

	toggleShuffle(): Promise<string> {
		return this.#command(TOGGLE_SHUFFLE_SCRIPT);
	}

	cycleRepeat(): Promise<string> {
		return this.#command(SET_REPEAT_SCRIPT, [nextRepeat(this.#snapshot.repeat)]);
	}

	changeVolume(delta: number, target: VolumeTarget): Promise<string> {
		const script = target === "system" ? SYSTEM_VOLUME_SCRIPT : MUSIC_VOLUME_SCRIPT;
		return this.#command(script, [delta < 0 ? "down" : "up", String(Math.abs(Math.round(delta)))]);
	}

	playPlaylist(id: string, shuffle: PlaylistShuffle = "keep"): Promise<string> {
		return this.#command(PLAY_PLAYLIST_SCRIPT, [id, shuffle]);
	}

	/** Liste des playlists (mise en cache ; `force` pour relire Music). */
	async playlists(force = false): Promise<Playlist[]> {
		if (!this.#playlists || force) {
			this.#playlists = parsePlaylists(await runAppleScript(LIST_PLAYLISTS_SCRIPT, [], 15000));
		}
		return this.#playlists;
	}
}

/** Erreurs AppleScript liées au réglage Confidentialité → Automatisation de macOS. */
function isPermissionError(e: unknown): boolean {
	return /-1743|-1744|not authori[sz]ed|n.est pas autoris|not allowed/i.test(String(e));
}

export type VolumeTarget = "music" | "system";
export type PlaylistShuffle = "keep" | "true" | "false";

export const music = new MusicController();
