import { execFile } from "node:child_process";

/**
 * Exécute un script AppleScript via `osascript`.
 *
 * Les valeurs dynamiques (nom de playlist, pas de volume, chemins) sont toujours passées en arguments (`argv`)
 * et jamais interpolées dans le script, pour éviter toute injection.
 */
export function runAppleScript(script: string, args: readonly string[] = [], timeoutMs = 5000): Promise<string> {
	return new Promise((resolve, reject) => {
		execFile(
			"/usr/bin/osascript",
			["-e", script, ...args],
			{ timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024, encoding: "utf8" },
			(error, stdout, stderr) => {
				if (error) {
					reject(new Error(`osascript: ${stderr?.trim() || error.message}`));
					return;
				}
				resolve(stdout);
			},
		);
	});
}

/** Préambule commun : séparateurs identiques à ceux de `parse.ts`. */
const SEPARATORS = `
	set RS to character id 30
	set US to character id 31`;

/**
 * État complet du lecteur en un seul appel (interrogé toutes les secondes).
 * Ne lance jamais Music : renvoie `not_running` si l'app est fermée.
 */
export const STATUS_SCRIPT = `
on run argv
	${SEPARATORS}
	if application "Music" is not running then return "not_running"
	tell application "Music"
		set st to player state as string
		set sh to "false"
		set rp to "off"
		set vol to "0"
		set po to "0"
		set pid to ""
		set tn to ""
		set ar to ""
		set al to ""
		set du to "0"
		set fav to "false"
		try
			set sh to shuffle enabled as string
		end try
		try
			set rp to song repeat as string
		end try
		try
			set vol to sound volume as string
		end try
		try
			set po to player position as string
		end try
		if st is not "stopped" then
			try
				set t to current track
				set tn to name of t
				try
					set ar to artist of t
				end try
				try
					set al to album of t
				end try
				try
					set du to (duration of t) as string
				end try
				try
					set pid to persistent ID of t
				end try
				try
					set fav to (favorited of t) as string
				on error
					try
						set fav to (loved of t) as string
					end try
				end try
			end try
		end if
	end tell
	return "ok" & RS & st & RS & sh & RS & rp & RS & vol & RS & po & RS & pid & RS & tn & RS & ar & RS & al & RS & du & RS & fav
end run`;

export const PLAY_PAUSE_SCRIPT = `tell application "Music" to playpause`;
export const NEXT_SCRIPT = `tell application "Music" to next track`;
export const PREVIOUS_SCRIPT = `tell application "Music" to previous track`;

/** Bascule le favori de la piste courante (`favorited` sur macOS récents, `loved` sur les plus anciens). */
export const TOGGLE_FAVORITE_SCRIPT = `
tell application "Music"
	set t to current track
	try
		set newValue to not (favorited of t)
		set favorited of t to newValue
	on error
		set newValue to not (loved of t)
		set loved of t to newValue
	end try
	return newValue as string
end tell`;

/** argv : [pas] (entier, peut être négatif). Renvoie le nouveau volume de Music. */
export const MUSIC_VOLUME_SCRIPT = `
on run argv
	set delta to (item 1 of argv) as integer
	tell application "Music"
		set newVolume to (sound volume) + delta
		if newVolume < 0 then set newVolume to 0
		if newVolume > 100 then set newVolume to 100
		set sound volume to newVolume
		return sound volume as string
	end tell
end run`;

/** argv : [pas]. Agit sur le volume de sortie du Mac. Renvoie le nouveau volume système. */
export const SYSTEM_VOLUME_SCRIPT = `
on run argv
	set delta to (item 1 of argv) as integer
	set newVolume to (output volume of (get volume settings)) + delta
	if newVolume < 0 then set newVolume to 0
	if newVolume > 100 then set newVolume to 100
	set volume output volume newVolume
	return (output volume of (get volume settings)) as string
end run`;

export const SYSTEM_VOLUME_GET_SCRIPT = `return (output volume of (get volume settings)) as string`;

export const TOGGLE_SHUFFLE_SCRIPT = `
tell application "Music"
	set shuffle enabled to not shuffle enabled
	return shuffle enabled as string
end tell`;

/** argv : [off|all|one]. */
export const SET_REPEAT_SCRIPT = `
on run argv
	set repeatMode to item 1 of argv
	tell application "Music"
		if repeatMode is "all" then
			set song repeat to all
		else if repeatMode is "one" then
			set song repeat to one
		else
			set song repeat to off
		end if
		return song repeat as string
	end tell
end run`;

/** Liste des playlists de l'utilisateur : `id␞nom␟…`. Lance Music si nécessaire. */
export const LIST_PLAYLISTS_SCRIPT = `
on run argv
	${SEPARATORS}
	set out to ""
	tell application "Music"
		repeat with p in (every user playlist)
			try
				set out to out & (persistent ID of p) & RS & (name of p) & US
			end try
		end repeat
	end tell
	return out
end run`;

/** argv : [persistent ID, "true"|"false"|"keep" pour l'aléatoire]. */
export const PLAY_PLAYLIST_SCRIPT = `
on run argv
	set playlistId to item 1 of argv
	set shuffleMode to item 2 of argv
	tell application "Music"
		set p to (first playlist whose persistent ID is playlistId)
		if shuffleMode is "true" then set shuffle enabled to true
		if shuffleMode is "false" then set shuffle enabled to false
		play p
	end tell
	return "ok"
end run`;

/**
 * argv : [chemin de sortie]. Écrit les données brutes de la pochette de la piste courante dans le fichier.
 * Renvoie `ok`, ou `none` si la piste n'a pas de pochette accessible (fréquent pour les titres en streaming).
 */
export const EXPORT_ARTWORK_SCRIPT = `
on run argv
	set outPath to item 1 of argv
	tell application "Music"
		try
			set a to artwork 1 of current track
			set d to raw data of a
		on error
			return "none"
		end try
	end tell
	set f to open for access (POSIX file outPath) with write permission
	try
		set eof f to 0
		write d to f
		close access f
	on error
		try
			close access f
		end try
		return "none"
	end try
	return "ok"
end run`;
