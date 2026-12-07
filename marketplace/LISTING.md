# Fiche Marketplace : NeoMusic 1.0.0

Textes et visuels à reprendre dans le [Maker Console](https://maker.elgato.com) pour la soumission.

## Fichiers

| Champ Maker Console | Fichier | Format |
| --- | --- | --- |
| Product file | `com.ritooon.neomusic.streamDeckPlugin` (release GitHub v1.0.0) | généré par `npm run pack` |
| Thumbnail | `marketplace/thumbnail.png` | 1920 × 960 PNG |
| Gallery (3 minimum) | `marketplace/gallery-1-controls.png`, `gallery-2-infobar.png`, `gallery-3-states.png` | 1920 × 960 PNG |
| App icon | `marketplace/app-icon.png` | 288 × 288 PNG |

Les visuels sont générés par `scripts/render-marketplace.ts` (voir l'en-tête du script).

## Nom

NeoMusic

## Tags

Stream Deck Neo · macOS · Music · Media · Now Playing · Infobar

## Description (EN), 1 500 caractères maximum

> Control Apple Music on your Mac from Stream Deck Neo, and see what's playing right on the Neo Infobar.
>
> NeoMusic adds a set of music controls whose keys always reflect the current state:
> • Play / Pause in a single key, showing play or pause
> • Next and Previous track
> • Favorite: add or remove the current track from your favorites (filled heart when it is a favorite)
> • Volume + / − for the Music app or the Mac output, with adjustable step and live level
> • Shuffle and Repeat (off, all, one) with their current state
> • Playlist: pick any of your playlists, launch it in one press, optionally turning shuffle on or off
>
> Now Playing on the Infobar: album artwork, track name, artist and album, a progress bar and elapsed / total time, updated every second.
>
> Requirements: macOS 13 or later, the Music app, Stream Deck 7.6 or later. On first use, allow Stream Deck to control Music (System Settings › Privacy & Security › Automation).
>
> Not affiliated with or endorsed by Apple. Apple Music is a trademark of Apple Inc.

## Description (FR)

> Pilotez Apple Music sur votre Mac depuis le Stream Deck Neo, et affichez le titre en cours directement sur l'info bar du Neo.
>
> NeoMusic ajoute des commandes dont les touches reflètent toujours l'état du lecteur :
> • Lecture / Pause sur une seule touche, avec l'icône qui suit l'état
> • Titre suivant et précédent
> • Favori : ajoute ou retire le titre en cours des favoris (cœur plein s'il est en favori)
> • Volume + / − de l'app Music ou du Mac, pas réglable et niveau affiché
> • Aléatoire et Répéter (désactivé, tout, un titre), avec l'état actuel
> • Playlist : choisissez une de vos playlists et lancez-la d'un appui, en activant ou coupant l'aléatoire si besoin
>
> En cours de lecture sur l'info bar : pochette, titre, artiste et album, barre de progression et temps écoulé / total, rafraîchis chaque seconde.
>
> Prérequis : macOS 13 ou plus récent, l'app Music, Stream Deck 7.6 ou plus récent. Au premier lancement, autorisez Stream Deck à contrôler Music (Réglages Système › Confidentialité et sécurité › Automatisation).
>
> Non affilié à Apple ni approuvé par Apple. Apple Music est une marque d'Apple Inc.

## Notes de version (1.0.0)

> First release: Play/Pause, Next, Previous, Favorite, Volume +/−, Shuffle, Repeat and Playlist keys with live state, plus a Now Playing action for the Stream Deck Neo Infobar (artwork, track, artist, progress).

## À faire dans le Maker Console

1. Se connecter sur https://maker.elgato.com (créer le profil Maker si besoin).
2. Nouveau produit : Stream Deck › Plugin, puis importer le fichier `.streamDeckPlugin`.
3. Renseigner le nom, la description, les tags, le prix (gratuit ou payant ; ce choix ne pourra plus être modifié) et un lien de support (par exemple l'onglet Issues du dépôt GitHub).
4. Importer la vignette, les 3 images de galerie et l'icône d'app.
5. Coller les notes de version, puis soumettre à la revue. Pour tester d'abord la version protégée par DRM, décocher « Publish after review ».
