# NeoMusic : Apple Music sur Stream Deck Neo

Plugin Stream Deck (SDK 3, Node.js) pour piloter **Apple Music sur macOS** depuis un **Stream Deck Neo**, avec l'info bar « En cours de lecture ».

## Actions

| Action | Rôle | État affiché |
| --- | --- | --- |
| Lecture / Pause | Une seule touche pour lancer ou mettre en pause | Icône ▶︎ à l'arrêt, ❚❚ pendant la lecture |
| Suivant / Précédent | Titre suivant / précédent | — |
| Favori | Ajoute ou retire le titre en cours des favoris | Cœur plein (violet) si le titre est en favori |
| Volume + / Volume - | Change le volume de **l'app Music** (défaut) ou du **Mac**, pas réglable (1–20, défaut 5) | Niveau en % sous l'icône |
| Aléatoire | Active ou désactive le mode aléatoire | Violet = actif, gris = inactif |
| Répéter | Désactivé → tout → un seul titre | Gris / violet / violet avec badge « 1 » |
| Playlist | Lance la playlist choisie dans l'inspecteur (liste lue dans Music), avec l'option d'activer ou de couper l'aléatoire | Nom de la playlist sous l'icône |
| En cours de lecture (info bar Neo) | Pochette, titre, artiste — album, barre de progression et temps `1:23 / 3:45` | Pochette atténuée en pause |

## Prérequis

- macOS 13 ou plus récent, app **Music**
- **Stream Deck 7.6** ou plus récent (première version qui ouvre l'info bar du Neo aux plugins)
- Node.js 20+ et le CLI Stream Deck pour le développement : `npm i -g @elgato/cli`

## Installation en développement

```bash
npm install
npm run build        # génère les icônes et compile vers com.ritooon.neomusic.sdPlugin/bin
npm run link         # lie le plugin à l'app Stream Deck (streamdeck link)
npm run watch        # recompile et redémarre le plugin à chaque modification
```

Au premier appui, macOS demande d'autoriser **Stream Deck à contrôler Music** (Réglages Système → Confidentialité et sécurité → Automatisation).

Pour l'info bar : dans l'app Stream Deck, glisser l'action **En cours de lecture** sur l'info bar du Neo.

Autres commandes : `npm test` (tests unitaires), `npm run typecheck`, `npm run validate` (manifeste et layouts), `npm run pack` (crée le `.streamDeckPlugin`).

## Fonctionnement

- `src/music/music-controller.ts` interroge Music toutes les secondes avec **un seul** script AppleScript (`osascript`), et seulement tant qu'au moins une action est visible. Music n'est jamais lancé par l'interrogation ; seules les commandes (lecture, playlist…) peuvent l'ouvrir.
- Les commandes passent leurs paramètres en `argv` à `osascript` (pas d'interpolation dans le script).
- Les images des touches sont des SVG générés à l'exécution (`src/icons.ts`) ; les mêmes pictogrammes servent à générer les icônes statiques du manifeste (`npm run icons`).
- **Pochette** : d'abord la pochette embarquée dans la piste (export AppleScript puis réduction avec `sips`). Pour les titres Apple Music en streaming, AppleScript ne la fournit souvent pas : le plugin la cherche alors sur l'API publique **iTunes Search** (artiste + titre). Les pochettes sont mises en cache.
- Info bar : layout `layouts/now-playing.json` (232 × 50 px). Seuls les éléments modifiés sont renvoyés au Stream Deck.

## Langues

Le plugin est en anglais (langue par défaut) et en français. Stream Deck choisit selon sa propre langue.

- Noms et infobulles des actions : `en.json` / `fr.json` dans le dossier `.sdPlugin` (le manifeste contient l'anglais).
- Messages de l'info bar : section `Localization` de ces mêmes fichiers, lue avec `streamDeck.i18n.t()`.
- Inspecteurs de propriétés : `SDPIComponents.i18n.locales` dans chaque fichier `ui/*.html`.

Pour ajouter une langue (de, es, ja, ko, zh_CN, zh_TW), créer le fichier JSON correspondant et compléter les deux fichiers HTML. Le test `test/i18n.test.ts` vérifie que tout est traduit.

## Limites connues

- macOS uniquement : Apple Music sous Windows n'offre pas d'interface de script.
- Le favori s'appuie sur la propriété `favorited` (macOS récents) ou `loved` (plus anciens). Pour un titre en streaming qui n'est pas dans la bibliothèque, Music peut refuser la modification : la touche affiche alors l'alerte.
- La progression est rafraîchie toutes les secondes.
