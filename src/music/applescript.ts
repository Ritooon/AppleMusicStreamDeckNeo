import { execFile } from "node:child_process";

/**
 * Exécute un script AppleScript via `osascript`.
 *
 * Les valeurs dynamiques (nom de playlist, pas de volume, chemins) sont toujours passées en arguments (`argv`)
 * et jamais interpolées dans le script, pour éviter toute injection.
 */
export function runAppleScript(script: string, args: readonly string[] = [], timeoutMs = 5000): Promise<string> {
	// osascript lit un argument commençant par « - » comme une option (ex. « -5 ») et échoue.
	const unsafe = args.find((arg) => arg.startsWith("-"));
	if (unsafe !== undefined) return Promise.reject(new Error(`Argument osascript invalide : ${unsafe}`));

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
	set fieldSep to character id 30
	set itemSep to character id 31`;

/**
 * État complet du lecteur en un seul appel (interrogé toutes les secondes).
 * Ne lance jamais Music : renvoie `not_running` si l'app est fermée.
 */
export const STATUS_SCRIPT = `
on run argv
	${SEPARATORS}
	if application "Music" is not running then return "not_running"
	tell application "Music"
		set playerState to player state as string
		set shuffleState to "false"
		set repeatState to "off"
		set volumeLevel to "0"
		set positionValue to "0"
		set trackId to ""
		set trackName to ""
		set artistName to ""
		set albumName to ""
		set durationValue to "0"
		set favoriteState to "false"
		try
			set shuffleState to shuffle enabled as string
		end try
		try
			set repeatState to song repeat as string
		end try
		try
			set volumeLevel to sound volume as string
		end try
		try
			set positionValue to player position as string
		end try
		if playerState is not "stopped" then
			try
				set theTrack to current track
				set trackName to name of theTrack
				try
					set artistName to artist of theTrack
				end try
				try
					set albumName to album of theTrack
				end try
				try
					set durationValue to (duration of theTrack) as string
				end try
				try
					set trackId to persistent ID of theTrack
				end try
				try
					set favoriteState to (favorited of theTrack) as string
				on error
					try
						set favoriteState to (loved of theTrack) as string
					end try
				end try
			end try
		end if
	end tell
	return "ok" & fieldSep & playerState & fieldSep & shuffleState & fieldSep & repeatState & fieldSep & volumeLevel & fieldSep & positionValue & fieldSep & trackId & fieldSep & trackName & fieldSep & artistName & fieldSep & albumName & fieldSep & durationValue & fieldSep & favoriteState
end run`;

export const PLAY_PAUSE_SCRIPT = `tell application "Music" to playpause`;
export const NEXT_SCRIPT = `tell application "Music" to next track`;
export const PREVIOUS_SCRIPT = `tell application "Music" to previous track`;

/** Bascule le favori de la piste courante (`favorited` sur macOS récents, `loved` sur les plus anciens). */
export const TOGGLE_FAVORITE_SCRIPT = `
tell application "Music"
	set theTrack to current track
	try
		set newValue to not (favorited of theTrack)
		set favorited of theTrack to newValue
	on error
		set newValue to not (loved of theTrack)
		set loved of theTrack to newValue
	end try
	return newValue as string
end tell`;

/** argv : [up|down, pas positif]. Renvoie le nouveau volume de Music. */
export const MUSIC_VOLUME_SCRIPT = `
on run argv
	set delta to (item 2 of argv) as integer
	if (item 1 of argv) is "down" then set delta to -delta
	tell application "Music"
		set newVolume to (sound volume) + delta
		if newVolume < 0 then set newVolume to 0
		if newVolume > 100 then set newVolume to 100
		set sound volume to newVolume
		return sound volume as string
	end tell
end run`;

/** argv : [up|down, pas positif]. Agit sur le volume de sortie du Mac. Renvoie le nouveau volume système. */
export const SYSTEM_VOLUME_SCRIPT = `
on run argv
	set delta to (item 2 of argv) as integer
	if (item 1 of argv) is "down" then set delta to -delta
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
	set resultText to ""
	tell application "Music"
		repeat with thePlaylist in (every user playlist)
			try
				set resultText to resultText & (persistent ID of thePlaylist) & fieldSep & (name of thePlaylist) & itemSep
			end try
		end repeat
	end tell
	return resultText
end run`;

/** argv : [persistent ID, "true"|"false"|"keep" pour l'aléatoire]. */
export const PLAY_PLAYLIST_SCRIPT = `
on run argv
	set playlistId to item 1 of argv
	set shuffleMode to item 2 of argv
	tell application "Music"
		set thePlaylist to (first playlist whose persistent ID is playlistId)
		if shuffleMode is "true" then set shuffle enabled to true
		if shuffleMode is "false" then set shuffle enabled to false
		play thePlaylist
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
			set theArtwork to artwork 1 of current track
			set artworkData to raw data of theArtwork
		on error
			return "none"
		end try
	end tell
	set outFile to open for access (POSIX file outPath) with write permission
	try
		set eof outFile to 0
		write artworkData to outFile
		close access outFile
	on error
		try
			close access outFile
		end try
		return "none"
	end try
	return "ok"
end run`;
