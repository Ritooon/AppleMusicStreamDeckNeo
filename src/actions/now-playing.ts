import { action, type FeedbackPayload, type NeoInfobarAction, SingletonAction, type WillAppearEvent, type WillDisappearEvent } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { artworkPlaceholder, svgDataUrl } from "../icons";
import { music, type MusicSnapshot } from "../music/music-controller";
import { formatTime, progressPercent } from "../music/parse";

const LAYOUT = "layouts/now-playing.json";
const PLACEHOLDER = svgDataUrl(artworkPlaceholder());

/** Valeurs affichées dans l'info bar ; une entrée par item du layout. */
type InfobarView = {
	artwork: string;
	artworkOpacity: 0.5 | 1;
	track: string;
	artist: string;
	progress: number;
	time: string;
};

/**
 * Info bar du Stream Deck Neo : pochette, titre, artiste et avancement de la lecture.
 * Action d'affichage uniquement (l'info bar ne reçoit pas d'appui).
 */
@action({ UUID: "com.ritooon.neomusic.now-playing" })
export class NowPlayingAction extends SingletonAction {
	/** Dernière vue envoyée par instance, pour n'envoyer que ce qui change (la pochette pèse plusieurs Ko). */
	readonly #lastView = new Map<string, InfobarView>();

	constructor() {
		super();
		music.subscribe((snapshot) => {
			for (const action of this.actions) {
				if (action.isNeoInfobar()) void this.#update(action, snapshot);
			}
		});
	}

	override async onWillAppear(ev: WillAppearEvent): Promise<void> {
		if (!ev.action.isNeoInfobar()) return;
		this.#lastView.delete(ev.action.id);
		music.retain(ev.action.id);
		// Le layout doit être renvoyé à chaque apparition.
		await ev.action.setFeedbackLayout(LAYOUT);
		await this.#update(ev.action, music.snapshot);
	}

	override onWillDisappear(ev: WillDisappearEvent): void {
		this.#lastView.delete(ev.action.id);
		music.release(ev.action.id);
	}

	async #update(action: NeoInfobarAction<JsonObject>, snapshot: MusicSnapshot): Promise<void> {
		const view = toView(snapshot);
		const last = this.#lastView.get(action.id);
		this.#lastView.set(action.id, view);

		const feedback: FeedbackPayload = {};
		if (last?.artwork !== view.artwork || last.artworkOpacity !== view.artworkOpacity) {
			feedback.artwork = { value: view.artwork, opacity: view.artworkOpacity };
		}
		if (last?.track !== view.track) feedback.track = view.track;
		if (last?.artist !== view.artist) feedback.artist = view.artist;
		if (last?.progress !== view.progress) feedback.progress = view.progress;
		if (last?.time !== view.time) feedback.time = view.time;

		if (Object.keys(feedback).length > 0) await action.setFeedback(feedback);
	}
}

/** Calcule le contenu de l'info bar à partir de l'état du lecteur. */
export function toView(snapshot: MusicSnapshot): InfobarView {
	if (snapshot.error === "permission") {
		return { artwork: PLACEHOLDER, artworkOpacity: 1, track: "Accès à Music refusé", artist: "Réglages › Confidentialité › Automatisation", progress: 0, time: "" };
	}
	if (snapshot.error) {
		return { artwork: PLACEHOLDER, artworkOpacity: 1, track: "Music ne répond pas", artist: "Voir les logs du plugin", progress: 0, time: "" };
	}
	if (!snapshot.running) {
		return { artwork: PLACEHOLDER, artworkOpacity: 1, track: "Apple Music", artist: "Music n'est pas ouvert", progress: 0, time: "" };
	}

	const { track } = snapshot;
	if (!track || snapshot.state === "stopped") {
		return { artwork: PLACEHOLDER, artworkOpacity: 1, track: "Apple Music", artist: "Aucune lecture en cours", progress: 0, time: "" };
	}

	const subtitle = [track.artist, track.album].filter(Boolean).join(" — ");
	return {
		artwork: snapshot.artwork ?? PLACEHOLDER,
		artworkOpacity: snapshot.state === "paused" ? 0.5 : 1,
		track: track.name,
		artist: subtitle,
		progress: progressPercent(snapshot.position, track.duration),
		time: track.duration > 0 ? `${formatTime(snapshot.position)} / ${formatTime(track.duration)}` : formatTime(snapshot.position),
	};
}
