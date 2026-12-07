import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
	clampVolume,
	formatTime,
	nextRepeat,
	parseNumber,
	parsePlaylists,
	parseStatus,
	progressPercent,
} from "../src/music/parse.ts";

const RS = "\u001e";
const US = "\u001f";

describe("parseStatus", () => {
	it("renvoie « non lancé » quand Music est fermé", () => {
		assert.equal(parseStatus("not_running\n").running, false);
	});

	it("analyse une lecture en cours (décimales françaises)", () => {
		const out = ["ok", "playing", "true", "all", "42", "83,5", "ABC123", "Titre", "Artiste", "Album", "215,25", "true"].join(RS) + "\n";
		assert.deepEqual(parseStatus(out), {
			running: true,
			state: "playing",
			shuffle: true,
			repeat: "all",
			volume: 42,
			position: 83.5,
			track: { id: "ABC123", name: "Titre", artist: "Artiste", album: "Album", duration: 215.25, favorited: true },
		});
	});

	it("gère l'arrêt sans piste", () => {
		const out = ["ok", "stopped", "false", "off", "100", "0", "", "", "", "", "0", "false"].join(RS);
		const status = parseStatus(out);
		assert.equal(status.state, "stopped");
		assert.equal(status.track, undefined);
	});

	it("construit un identifiant de secours sans persistent ID", () => {
		const out = ["ok", "paused", "false", "one", "10", "1", "", "Radio", "Live", "", "0", "false"].join(RS);
		const status = parseStatus(out);
		assert.equal(status.state, "paused");
		assert.equal(status.repeat, "one");
		assert.equal(status.track?.id, "Radio|Live");
	});
});

describe("parsePlaylists", () => {
	it("découpe et dédoublonne", () => {
		const out = `A${RS}Chill${US}B${RS}Rock${US}A${RS}Chill bis${US}\n`;
		assert.deepEqual(parsePlaylists(out), [
			{ id: "A", name: "Chill" },
			{ id: "B", name: "Rock" },
		]);
	});
});

describe("formatage", () => {
	it("formatTime", () => {
		assert.equal(formatTime(0), "0:00");
		assert.equal(formatTime(83.9), "1:23");
		assert.equal(formatTime(3725), "1:02:05");
		assert.equal(formatTime(-5), "0:00");
	});

	it("progressPercent", () => {
		assert.equal(progressPercent(50, 200), 25);
		assert.equal(progressPercent(10, 0), 0);
		assert.equal(progressPercent(300, 200), 100);
	});

	it("nextRepeat suit l'ordre de Music", () => {
		assert.equal(nextRepeat("off"), "all");
		assert.equal(nextRepeat("all"), "one");
		assert.equal(nextRepeat("one"), "off");
	});

	it("parseNumber / clampVolume", () => {
		assert.equal(parseNumber("12,5"), 12.5);
		assert.equal(parseNumber("abc"), 0);
		assert.equal(clampVolume(120), 100);
		assert.equal(clampVolume(-3), 0);
	});
});
