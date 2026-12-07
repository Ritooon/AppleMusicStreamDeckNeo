import streamDeck, { action, type DidReceiveSettingsEvent, type SendToPluginEvent } from "@elgato/streamdeck";
import type { JsonValue } from "@elgato/utils";

import { ACCENT, keyImage } from "../icons";
import { music, type PlaylistShuffle } from "../music/music-controller";
import { MusicKeyAction } from "./music-key-action";

type PlaylistSettings = {
	/** Persistent ID de la playlist choisie dans l'inspecteur de propriétés. */
	playlistId?: string;
	/** Nom de la playlist (affiché sur la touche). */
	playlistName?: string;
	/** Aléatoire au lancement : `keep` (ne rien changer, défaut), `true` ou `false`. */
	shuffle?: PlaylistShuffle;
};

/** Lance une playlist configurée. Le nom de la playlist est affiché sous l'icône. */
@action({ UUID: "com.ritooon.neomusic.playlist" })
export class PlaylistAction extends MusicKeyAction<PlaylistSettings> {
	protected override render(_snapshot: unknown, settings: PlaylistSettings): string {
		return keyImage("playlist", ACCENT, settings.playlistName ? truncate(settings.playlistName, 10) : undefined);
	}

	protected override async press(settings: PlaylistSettings): Promise<unknown> {
		if (!settings.playlistId) throw new Error("Aucune playlist configurée");
		return music.playPlaylist(settings.playlistId, settings.shuffle ?? "keep");
	}

	/** Fournit la liste des playlists au menu déroulant de l'inspecteur (sdpi-components `datasource`). */
	override async onSendToPlugin(ev: SendToPluginEvent<JsonValue, PlaylistSettings>): Promise<void> {
		const payload = ev.payload as { event?: string; isRefresh?: boolean } | null;
		if (payload?.event !== "getPlaylists") return;

		let items: { label: string; value: string }[] = [];
		try {
			const playlists = await music.playlists(payload.isRefresh === true);
			items = playlists.map((p) => ({ label: p.name, value: p.id }));
		} catch (e) {
			streamDeck.logger.error(`Liste des playlists impossible : ${String(e)}`);
		}
		await streamDeck.ui.sendToPropertyInspector({ event: "getPlaylists", items });
	}

	/** Mémorise le nom de la playlist choisie pour l'afficher sur la touche. */
	override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<PlaylistSettings>): Promise<void> {
		const settings = ev.payload.settings;
		if (settings.playlistId) {
			try {
				const name = (await music.playlists()).find((p) => p.id === settings.playlistId)?.name;
				if (name && name !== settings.playlistName) {
					settings.playlistName = name;
					await ev.action.setSettings(settings);
				}
			} catch (e) {
				streamDeck.logger.warn(`Nom de playlist introuvable : ${String(e)}`);
			}
		}
		await super.onDidReceiveSettings(ev);
	}
}

function truncate(value: string, max: number): string {
	return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
