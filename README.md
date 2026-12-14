# NeoMusic: Apple Music for Stream Deck Neo

[Version française](README.fr.md)

Control **Apple Music on your Mac** from an **Elgato Stream Deck Neo**, and see what's playing right on the Neo **Infobar**: artwork, track, artist and progress.

NeoMusic is free and open source ([MIT](LICENSE)).

![Music keys](marketplace/gallery-1-controls.png)

## Features

| Action | What it does | What the key shows |
| --- | --- | --- |
| Play / Pause | One key to play or pause | ▶︎ when stopped, ❚❚ while playing |
| Next / Previous | Skip to the next or previous track | |
| Favorite | Adds or removes the current track from your favorites | Filled heart when the track is a favorite |
| Volume Up / Volume Down | Changes the volume of the **Music app** (default) or of the **Mac**, adjustable step (1 to 20, default 5) | Current level in % |
| Shuffle | Turns shuffle on or off | Highlighted when on |
| Repeat | Cycles off → all → one | Grey / highlighted / highlighted with a "1" badge |
| Playlist | Starts the playlist you picked in the settings, optionally turning shuffle on or off | Playlist name under the icon |
| Now Playing (Neo Infobar) | Artwork, track, artist and album, progress bar and `1:23 / 3:45` time | Dimmed artwork while paused |

The plugin is available in English and French (it follows the Stream Deck app's language).

![Now Playing on the Infobar](marketplace/gallery-2-infobar.png)

## Requirements

- A Mac with **macOS 13** (Ventura) or later and the **Music** app
- **Stream Deck app 7.6** or later (the first version that lets plugins use the Neo Infobar)
- A **Stream Deck Neo** for the Infobar. The keys also work on any other Stream Deck model.

Windows is not supported: Apple Music for Windows has no scripting interface.

## Install

1. Download **[com.ritooon.neomusic.streamDeckPlugin](https://github.com/Ritooon/AppleMusicStreamDeckNeo/raw/main/release/com.ritooon.neomusic.streamDeckPlugin)** (or the file attached to the latest [release](https://github.com/Ritooon/AppleMusicStreamDeckNeo/releases)).
2. Double-click the file. The Stream Deck app opens and installs the plugin.
3. The actions appear in the **NeoMusic** category of the action list.

To update, download the new file and double-click it again. To uninstall, remove it from the Plugins tab of the Stream Deck app settings.

## Usage

- Drag the actions you want onto your keys.
- **Now Playing**: drag it onto the Neo **Infobar** (the strip between the keys and the touch points).
- **Playlist**: select the key, then pick a playlist from the list in the property inspector (the list is read from Music). You can also choose to turn shuffle on or off when the playlist starts.
- **Volume**: in the property inspector, choose whether the key changes the Music app volume or the Mac output volume, and set the step.

**First use:** macOS asks you to allow **Stream Deck to control Music**. Click OK. If you refused by mistake, turn it back on in System Settings › Privacy & Security › Automation › Stream Deck › Music.

![Key states](marketplace/gallery-3-states.png)

## Troubleshooting

- **Keys show an alert triangle:** Stream Deck is not allowed to control Music (see *First use* above), or Music rejected the command.
- **Favorite shows an alert:** for a streaming track that is not in your library, Music can refuse to change its favorite state. Add the track to your library first.
- **No artwork:** for Apple Music streaming tracks, AppleScript often doesn't expose the artwork. The plugin then looks it up on Apple's public iTunes Search API (artist + title). Some tracks have no match.
- **Logs:** `~/Library/Application Support/com.elgato.StreamDeck/Plugins/com.ritooon.neomusic.sdPlugin/logs/`

## Build from source

You need Node.js 20 or later and the Stream Deck CLI (`npm i -g @elgato/cli`).

```bash
git clone https://github.com/Ritooon/AppleMusicStreamDeckNeo.git
cd AppleMusicStreamDeckNeo
npm install
npm run build        # generates the icons and compiles to com.ritooon.neomusic.sdPlugin/bin
npm run link         # links the plugin folder to the Stream Deck app (macOS)
npm run watch        # rebuilds and restarts the plugin on every change
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests |
| `npm run typecheck` | TypeScript type check |
| `npm run validate` | Validates the manifest and layouts (run `npm run build` first) |
| `npm run pack` | Builds and creates `com.ritooon.neomusic.streamDeckPlugin` |

### How it works

- Built with the [Stream Deck SDK](https://github.com/elgatosf/streamdeck) v3 (Node.js, TypeScript, bundled with Rollup).
- `src/music/music-controller.ts` polls Music once per second with a **single** AppleScript run through `osascript`, and only while at least one NeoMusic action is visible. Polling never launches Music; only commands (play, playlist…) can open it.
- Commands pass their parameters to `osascript` as `argv`, never by string interpolation into the script.
- Key images are SVGs generated at runtime (`src/icons.ts`). The same pictograms produce the static manifest icons (`npm run icons`).
- Artwork: first the artwork embedded in the track (exported with AppleScript and resized with `sips`), then the iTunes Search API as a fallback. Artwork is cached.
- Infobar layout: `com.ritooon.neomusic.sdPlugin/layouts/now-playing.json` (232 × 50 px). Only changed elements are sent to Stream Deck.

### Project layout

```
src/actions/                    one file per group of actions
src/music/                      AppleScript, polling, parsing, artwork
src/icons.ts                    key images (SVG)
com.ritooon.neomusic.sdPlugin/  manifest, translations (en.json, fr.json), layouts, property inspectors (ui/)
scripts/                        icon and screenshot generation
test/                           unit tests (node:test)
release/                        ready-to-install build
```

### Translations

- Action names and tooltips: `en.json` / `fr.json` in the `.sdPlugin` folder (the manifest holds English).
- Infobar messages: the `Localization` section of the same files, read with `streamDeck.i18n.t()`.
- Property inspectors: `SDPIComponents.i18n.locales` in each `ui/*.html` file.

To add a language supported by Stream Deck (de, es, ja, ko, zh_CN, zh_TW), create its JSON file and complete the two HTML files. `test/i18n.test.ts` checks that every string is translated.

## Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a branch.
2. Make your change, then run `npm test`, `npm run typecheck` and `npm run build && npm run validate`.
3. Test it on a real Stream Deck with `npm run link` and `npm run watch`.
4. Open a pull request describing what changed and how you tested it.

GitHub Actions runs the tests and the build on every pull request.

### Publishing a release (maintainers)

1. Bump the version in `package.json` and in `com.ritooon.neomusic.sdPlugin/manifest.json` (`x.y.z.0`).
2. Run `npm run pack` and copy the file to `release/` so the direct download link stays current.
3. Create a GitHub release with a `vX.Y.Z` tag. The *Release* workflow builds the plugin and attaches the `.streamDeckPlugin` file to it.

## License

[MIT](LICENSE). Not affiliated with or endorsed by Apple or Elgato. Apple Music is a trademark of Apple Inc. Stream Deck is a trademark of Corsair Memory, Inc.
