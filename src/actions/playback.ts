import { action } from "@elgato/streamdeck";

import { ACCENT, keyImage } from "../icons";
import { music, type MusicSnapshot } from "../music/music-controller";
import { MusicKeyAction } from "./music-key-action";

/** Play / Pause sur une seule touche : l'icône reflète l'état du lecteur (pause affichée pendant la lecture). */
@action({ UUID: "com.ritooon.neomusic.play-pause" })
export class PlayPauseAction extends MusicKeyAction {
	protected override render(snapshot: MusicSnapshot): string {
		return snapshot.state === "playing" ? keyImage("pause") : keyImage("play");
	}

	protected override press(): Promise<unknown> {
		return music.playPause();
	}
}

/** Piste suivante. */
@action({ UUID: "com.ritooon.neomusic.next" })
export class NextAction extends MusicKeyAction {
	protected override press(): Promise<unknown> {
		return music.next();
	}
}

/** Piste précédente. */
@action({ UUID: "com.ritooon.neomusic.previous" })
export class PreviousAction extends MusicKeyAction {
	protected override press(): Promise<unknown> {
		return music.previous();
	}
}

/** Ajoute / retire la piste courante des favoris ; le cœur est plein quand la piste est en favori. */
@action({ UUID: "com.ritooon.neomusic.favorite" })
export class FavoriteAction extends MusicKeyAction {
	protected override render(snapshot: MusicSnapshot): string {
		return snapshot.track?.favorited ? keyImage("heartFilled", ACCENT) : keyImage("heart");
	}

	protected override async press(): Promise<unknown> {
		if (!music.snapshot.track) throw new Error("Aucune piste en cours");
		return music.toggleFavorite();
	}
}
