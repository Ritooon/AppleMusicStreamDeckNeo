import assert from "node:assert/strict";
import { it } from "node:test";

import * as scripts from "../src/music/applescript.ts";

// AppleScript réserve des mots courts (ordinaux « st », « nd », « rd », « th », articles « a », « an »…) :
// les utiliser comme variable provoque une erreur de syntaxe (-2741) à la compilation du script sur le Mac.
const RESERVED = new Set(["st", "nd", "rd", "th", "a", "an", "the", "it", "its", "me", "my", "id", "end", "some", "every"]);

it("les scripts n'utilisent pas de mot réservé comme variable", () => {
	for (const [name, script] of Object.entries(scripts)) {
		if (typeof script !== "string") continue;
		for (const [, variable] of script.matchAll(/\b(?:set|repeat with)\s+(\w+)\s+(?:to|in)\b/g)) {
			assert.ok(!RESERVED.has(variable.toLowerCase()), `${name} : variable réservée « ${variable} »`);
			assert.ok(variable.length >= 3, `${name} : variable trop courte « ${variable} »`);
		}
	}
});

it("refuse un argument qu'osascript lirait comme une option", async () => {
	await assert.rejects(scripts.runAppleScript("return 1", ["-5"]), /Argument osascript invalide/);
});
