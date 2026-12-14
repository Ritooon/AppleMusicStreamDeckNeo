# NeoMusic : Apple Music sur Stream Deck Neo

[English version](README.md)

Pilotez **Apple Music sur votre Mac** depuis un **Elgato Stream Deck Neo**, et affichez le titre en cours sur l'**info bar** du Neo : pochette, titre, artiste et progression.

NeoMusic est gratuit et open source ([MIT](LICENSE)).

![Touches](marketplace/gallery-1-controls.png)

## Fonctionnalités

| Action | Rôle | Ce qu'affiche la touche |
| --- | --- | --- |
| Lecture / Pause | Une seule touche pour lancer ou mettre en pause | ▶︎ à l'arrêt, ❚❚ pendant la lecture |
| Suivant / Précédent | Titre suivant ou précédent | |
| Favori | Ajoute ou retire le titre en cours des favoris | Cœur plein si le titre est en favori |
| Volume + / Volume - | Change le volume de **l'app Music** (par défaut) ou du **Mac**, pas réglable (1 à 20, 5 par défaut) | Niveau en % |
| Aléatoire | Active ou désactive le mode aléatoire | Mis en évidence quand il est actif |
| Répéter | Désactivé → tout → un seul titre | Gris / en évidence / en évidence avec un badge « 1 » |
| Playlist | Lance la playlist choisie dans les réglages, en activant ou coupant l'aléatoire si besoin | Nom de la playlist sous l'icône |
| En cours de lecture (info bar Neo) | Pochette, titre, artiste et album, barre de progression et temps `1:23 / 3:45` | Pochette atténuée en pause |

Le plugin est en anglais et en français (il suit la langue de l'app Stream Deck).

![En cours de lecture sur l'info bar](marketplace/gallery-2-infobar.png)

## Prérequis

- Un Mac sous **macOS 13** (Ventura) ou plus récent, avec l'app **Music**
- L'app **Stream Deck 7.6** ou plus récente (première version qui ouvre l'info bar du Neo aux plugins)
- Un **Stream Deck Neo** pour l'info bar. Les touches fonctionnent aussi sur les autres modèles de Stream Deck.

Windows n'est pas pris en charge : Apple Music pour Windows n'a pas d'interface de script.

## Installation

1. Téléchargez **[com.ritooon.neomusic.streamDeckPlugin](https://github.com/Ritooon/AppleMusicStreamDeckNeo/raw/main/release/com.ritooon.neomusic.streamDeckPlugin)** (ou le fichier joint à la dernière [release](https://github.com/Ritooon/AppleMusicStreamDeckNeo/releases)).
2. Double-cliquez sur le fichier. L'app Stream Deck s'ouvre et installe le plugin.
3. Les actions apparaissent dans la catégorie **NeoMusic** de la liste des actions.

Pour mettre à jour, téléchargez le nouveau fichier et double-cliquez dessus. Pour désinstaller, supprimez le plugin depuis l'onglet Plugins des réglages de l'app Stream Deck.

## Utilisation

- Glissez les actions voulues sur vos touches.
- **En cours de lecture** : glissez-la sur l'**info bar** du Neo (la bande entre les touches et les points tactiles).
- **Playlist** : sélectionnez la touche, puis choisissez une playlist dans la liste de l'inspecteur (lue dans Music). Vous pouvez aussi activer ou couper l'aléatoire au lancement.
- **Volume** : dans l'inspecteur, choisissez le volume de l'app Music ou celui du Mac, et réglez le pas.

**Premier lancement :** macOS demande d'autoriser **Stream Deck à contrôler Music**. Cliquez sur OK. En cas de refus par erreur, réactivez-le dans Réglages Système › Confidentialité et sécurité › Automatisation › Stream Deck › Music.

![États des touches](marketplace/gallery-3-states.png)

## Dépannage

- **Les touches affichent un triangle d'alerte :** Stream Deck n'a pas le droit de contrôler Music (voir *Premier lancement*), ou Music a refusé la commande.
- **Le favori affiche une alerte :** pour un titre en streaming absent de votre bibliothèque, Music peut refuser de changer le favori. Ajoutez d'abord le titre à la bibliothèque.
- **Pas de pochette :** pour les titres Apple Music en streaming, AppleScript ne fournit souvent pas la pochette. Le plugin la cherche alors sur l'API publique iTunes Search d'Apple (artiste + titre). Certains titres n'y sont pas trouvés.
- **Logs :** `~/Library/Application Support/com.elgato.StreamDeck/Plugins/com.ritooon.neomusic.sdPlugin/logs/`

## Compiler depuis les sources

Il faut Node.js 20 ou plus récent et le CLI Stream Deck (`npm i -g @elgato/cli`).

```bash
git clone https://github.com/Ritooon/AppleMusicStreamDeckNeo.git
cd AppleMusicStreamDeckNeo
npm install
npm run build        # génère les icônes et compile vers com.ritooon.neomusic.sdPlugin/bin
npm run link         # lie le dossier du plugin à l'app Stream Deck (macOS)
npm run watch        # recompile et redémarre le plugin à chaque modification
```

Autres commandes : `npm test` (tests unitaires), `npm run typecheck`, `npm run validate` (manifeste et layouts, après `npm run build`), `npm run pack` (crée le `.streamDeckPlugin`).

Le fonctionnement interne, l'organisation du code et l'ajout d'une langue sont décrits dans le [README anglais](README.md#how-it-works).

## Contribuer

Les issues et pull requests sont les bienvenues.

1. Forkez le dépôt et créez une branche.
2. Faites votre modification, puis lancez `npm test`, `npm run typecheck` et `npm run build && npm run validate`.
3. Testez sur un vrai Stream Deck avec `npm run link` et `npm run watch`.
4. Ouvrez une pull request qui décrit le changement et comment vous l'avez testé.

GitHub Actions lance les tests et le build sur chaque pull request.

### Publier une version (mainteneurs)

1. Augmentez la version dans `package.json` et dans `com.ritooon.neomusic.sdPlugin/manifest.json` (`x.y.z.0`).
2. Lancez `npm run pack` et copiez le fichier dans `release/` pour garder le lien de téléchargement direct à jour.
3. Créez une release GitHub avec un tag `vX.Y.Z`. Le workflow *Release* compile le plugin et joint le fichier `.streamDeckPlugin` à la release.

## Licence

[MIT](LICENSE). Non affilié à Apple ni à Elgato, ni approuvé par eux. Apple Music est une marque d'Apple Inc. Stream Deck est une marque de Corsair Memory, Inc.
