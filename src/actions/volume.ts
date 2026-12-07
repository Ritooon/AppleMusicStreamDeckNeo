import { action } from "@elgato/streamdeck";

import { keyImage } from "../icons";
import { music, type MusicSnapshot, type VolumeTarget } from "../music/music-controller";
import { MusicKeyAction } from "./music-key-action";

type VolumeSettings = {
	/** Pas de volume, en points (1–25). Défaut : 5. */
	step?: number;
	/** `music` (volume de l'app Music, défaut) ou `system` (volume de sortie du Mac). */
	target?: VolumeTarget;
};

const DEFAULT_STEP = 5;

abstract class VolumeAction extends MusicKeyAction<VolumeSettings> {
	protected abstract readonly direction: 1 | -1;

	protected override needsSystemVolume(settings: VolumeSettings): boolean {
		return settings.target === "system";
	}

	protected override render(snapshot: MusicSnapshot, settings: VolumeSettings): string {
		const glyph = this.direction > 0 ? "volumeUp" : "volumeDown";
		const level = settings.target === "system" ? snapshot.systemVolume : snapshot.running ? snapshot.volume : undefined;
		return keyImage(glyph, undefined, level === undefined ? undefined : `${level}%`);
	}

	protected override press(settings: VolumeSettings): Promise<unknown> {
		const step = Number(settings.step) > 0 ? Number(settings.step) : DEFAULT_STEP;
		return music.changeVolume(this.direction * step, settings.target ?? "music");
	}
}

/** Volume + */
@action({ UUID: "com.ritooon.neomusic.volume-up" })
export class VolumeUpAction extends VolumeAction {
	protected readonly direction = 1;
}

/** Volume − */
@action({ UUID: "com.ritooon.neomusic.volume-down" })
export class VolumeDownAction extends VolumeAction {
	protected readonly direction = -1;
}
