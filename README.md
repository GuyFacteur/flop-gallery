# FLOP. gallery

[Entrer dans la galerie](https://guyfacteur.github.io/flop-gallery/) · [Voir Pikachu](https://guyfacteur.github.io/flop-gallery/#pikachu) · [Voir Mew Rumble](https://guyfacteur.github.io/flop-gallery/#rumble)

Une galerie 3D de cartes Pokémon à parcourir sur ordinateur ou sur mobile. Le hall accueille Pikachu au chapeau de feutre gris. La première salle expose Amphinobi ★ et le triptyque *The Stolen Charkos*. Au bout de la galerie Mew, la dernière vitrine présente Mew Pokémon Rumble.

## Visite

Le menu **Exposition** donne accès à chaque œuvre. Clique sur une carte ou vise-la et appuie sur **F**. Les vitrines de Pikachu et Mew proposent les scans recto et verso. Pour les œuvres murales, tu peux agrandir la carte visible sur la photo.

| Action | Ordinateur | Écran tactile |
| --- | --- | --- |
| Se déplacer | ZQSD ou WASD | Joystick à gauche |
| Regarder | Souris | Glisser à droite |
| Examiner un scan | Molette et glisser | Pincer et glisser |
| Revenir dans la salle | Échap | Bouton de fermeture |

## Lancement local

Le site est statique et utilise WebGL. Depuis la racine du dépôt, lance un serveur HTTP local, par exemple avec Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Ouvre ensuite [la galerie locale](http://127.0.0.1:8000/). Aucun outil de compilation ni service externe n’est nécessaire.

## Crédits

Scénographie et collection de FLOP. gallery. Projet de collectionneur indépendant.

- Vincent van Gogh, *La Nuit étoilée*, 1889, détail. [MoMA, reproduction Google Art Project](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg).
- [Three.js](LICENSE-three.txt) et [Plus Jakarta Sans](OFL.txt).
