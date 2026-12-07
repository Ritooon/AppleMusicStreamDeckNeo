import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { it } from "node:test";

const dir = new URL("../com.ritooon.neomusic.sdPlugin/", import.meta.url);
const read = (file: string) => JSON.parse(readFileSync(new URL(file, dir), "utf8"));
const manifest = read("manifest.json");
const locales = { en: read("en.json"), fr: read("fr.json") };

it("chaque langue traduit le plugin et toutes ses actions", () => {
	for (const [lang, locale] of Object.entries(locales)) {
		assert.ok(locale.Name && locale.Description, `${lang} : Name / Description`);
		for (const { UUID } of manifest.Actions) {
			assert.ok(locale[UUID]?.Name && locale[UUID]?.Tooltip, `${lang} : ${UUID}`);
		}
	}
});

it("les textes affichés par le plugin sont traduits dans chaque langue", () => {
	const source = readFileSync(new URL("../src/actions/now-playing.ts", import.meta.url), "utf8");
	const keys = [...source.matchAll(/\bt\("([^"]+)"\)/g)].map((m) => m[1]);
	assert.ok(keys.length > 0);
	for (const [lang, locale] of Object.entries(locales)) {
		for (const key of keys) assert.ok(locale.Localization?.[key], `${lang} : « ${key} »`);
	}
});
