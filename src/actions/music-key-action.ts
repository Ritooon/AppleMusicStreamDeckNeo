import streamDeck, {
	type DidReceiveSettingsEvent,
	type KeyAction,
	type KeyDownEvent,
	SingletonAction,
	type WillAppearEvent,
	type WillDisappearEvent,
} from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { music, type MusicSnapshot } from "../music/music-controller";

const logger = streamDeck.logger.createScope("Action");

/**
 * Classe de base des touches Apple Music.
 *
 * - S'abonne à l'état du lecteur et redessine les touches visibles quand l'image calculée change.
 * - Mémorise les réglages de chaque instance pour pouvoir les utiliser lors du rendu.
 * - Affiche l'alerte Stream Deck (triangle jaune) si la commande échoue.
 */
export abstract class MusicKeyAction<TSettings extends JsonObject = JsonObject> extends SingletonAction<TSettings> {
	readonly #settings = new Map<string, TSettings>();
	readonly #lastImage = new Map<string, string>();

	constructor() {
		super();
		music.subscribe((snapshot) => {
			for (const action of this.actions) {
				if (action.isKey()) void this.#render(action, snapshot);
			}
		});
	}

	/** Image (SVG) de la touche pour l'état donné ; `undefined` pour garder l'image du manifeste. */
	protected render(_snapshot: MusicSnapshot, _settings: TSettings): string | undefined {
		return undefined;
	}

	/** Action déclenchée à l'appui sur la touche. */
	protected abstract press(settings: TSettings, ev: KeyDownEvent<TSettings>): Promise<unknown>;

	/** Indique si l'instance a besoin du volume système (touches volume en mode « Mac »). */
	protected needsSystemVolume(_settings: TSettings): boolean {
		return false;
	}

	protected settingsOf(id: string): TSettings {
		return this.#settings.get(id) ?? ({} as TSettings);
	}

	override async onWillAppear(ev: WillAppearEvent<TSettings>): Promise<void> {
		this.#settings.set(ev.action.id, ev.payload.settings);
		this.#lastImage.delete(ev.action.id);
		music.retain(ev.action.id, { systemVolume: this.needsSystemVolume(ev.payload.settings) });
		if (ev.action.isKey()) await this.#render(ev.action, music.snapshot);
	}

	override onWillDisappear(ev: WillDisappearEvent<TSettings>): void {
		this.#settings.delete(ev.action.id);
		this.#lastImage.delete(ev.action.id);
		music.release(ev.action.id);
	}

	override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<TSettings>): Promise<void> {
		this.#settings.set(ev.action.id, ev.payload.settings);
		music.retain(ev.action.id, { systemVolume: this.needsSystemVolume(ev.payload.settings) });
		if (ev.action.isKey()) await this.#render(ev.action, music.snapshot);
	}

	override async onKeyDown(ev: KeyDownEvent<TSettings>): Promise<void> {
		this.#settings.set(ev.action.id, ev.payload.settings);
		try {
			await this.press(ev.payload.settings, ev);
		} catch (e) {
			logger.error(`${this.manifestId} : ${String(e)}`);
			await ev.action.showAlert();
		}
	}

	async #render(action: KeyAction<TSettings>, snapshot: MusicSnapshot): Promise<void> {
		const image = this.render(snapshot, this.settingsOf(action.id));
		if (image === undefined || this.#lastImage.get(action.id) === image) return;
		this.#lastImage.set(action.id, image);
		// Stream Deck attend un SVG encodé en data URL ; un SVG brut est ignoré.
		await action.setImage(`data:image/svg+xml,${encodeURIComponent(image)}`);
	}
}
