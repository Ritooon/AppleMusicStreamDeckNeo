import { action } from "@elgato/streamdeck";

import { ACCENT, keyImage, MUTED } from "../icons";
import { music, type MusicSnapshot } from "../music/music-controller";
import { MusicKeyAction } from "./music-key-action";

/** Mode aléatoire : icône violette quand actif, grise sinon. */
@action({ UUID: "com.ritooon.neomusic.shuffle" })
export class ShuffleAction extends MusicKeyAction {
	protected override render(snapshot: MusicSnapshot): string {
		return keyImage("shuffle", snapshot.running && snapshot.shuffle ? ACCENT : MUTED);
	}

	protected override press(): Promise<unknown> {
		return music.toggleShuffle();
	}
}

/** Mode repeat : off (gris) → tout (violet) → un seul titre (violet, badge « 1 »). */
@action({ UUID: "com.ritooon.neomusic.repeat" })
export class RepeatAction extends MusicKeyAction {
	protected override render(snapshot: MusicSnapshot): string {
		if (!snapshot.running || snapshot.repeat === "off") return keyImage("repeat", MUTED);
		return snapshot.repeat === "one" ? keyImage("repeatOne", ACCENT) : keyImage("repeat", ACCENT);
	}

	protected override press(): Promise<unknown> {
		return music.cycleRepeat();
	}
}
