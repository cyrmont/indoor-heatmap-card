# Indoor Heatmap Card

Une carte de tableau de bord Home Assistant qui montre les températures de la maison comme une carte météo : un dégradé de couleurs sur votre plan, avec isothermes, sondes et radiateurs.

[English version](README.md)

![La carte en français sur téléphone](images/phone-fr.jpg)

- **Démarre toute seule.** Elle trouve vos sondes grâce aux pièces de Home Assistant et propose un plan provisoire.
- **Éditeur visuel.** Glissez et redimensionnez les pièces, qui s'accrochent entre elles, et placez les sondes où elles sont vraiment.
- **Murs et espaces ouverts.** Chaque pièce garde sa température ; les pièces attenantes d'une même zone partagent un dégradé.
- **Chauffage.** Un radiateur n'a de halo que s'il chauffe vraiment : vanne ouverte *et* chaudière en marche.
- **Plusieurs étages, °C et °F, français et anglais.**

Tout se passe dans votre navigateur, sans dépendance.

## Installation par le Marketplace (Home Assistant 2026.11 ou plus récent)

[![Ouvrir ce dépôt dans le Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=cyrmont&repository=indoor-heatmap-card&category=plugin)

Utilisez le bouton ci-dessus, ou :

1. Dans **Paramètres → Marketplace**, choisissez l'ajout par lien (**Add from link** en anglais). Un compte GitHub doit être connecté.
2. Collez `https://github.com/cyrmont/indoor-heatmap-card` et validez.
3. Ouvrez **Indoor Heatmap Card**, installez-la, puis rechargez votre navigateur.

## Installation avec HACS (Home Assistant 2026.10 ou plus ancien)

Dans HACS, ouvrez le menu ⋮ → **Dépôts personnalisés**, collez la même adresse et choisissez le type **Tableau de bord**.

## Installation manuelle

1. Copiez `dist/indoor-heatmap-card.js` dans `/config/www/`.
2. Dans **Paramètres → Tableaux de bord → ⋮ → Ressources**, ajoutez `/local/indoor-heatmap-card.js` comme **module JavaScript**.

Modifiez ensuite un tableau de bord, ajoutez une carte et cherchez **Heatmap de la maison**.

## Options

Presque tout se règle dans l'éditeur visuel. La liste complète des options YAML est dans le [README anglais](README.md#options).

## Bon à savoir

- **Les vannes de radiateur ne servent pas de sondes**, car elles mesurent contre un radiateur chaud. Si vous n'avez qu'un thermostat mural, cochez **Utiliser sa mesure de température** sous son nom dans l'éditeur.
- **Icône de radiateur orange :** la vanne est ouverte mais la chaudière est au repos. Sans chaudière déclarée, une vanne ouverte compte comme en chauffe.
- **L'état de chauffe** vient de l'attribut `hvac_action`. Un thermostat qui ne le fournit pas paraît toujours au repos.
- **Entre les sondes, les couleurs sont une estimation**, pas une mesure. Les pièces marquées ≈ n'ont pas de mesure.

Testée sur Home Assistant 2026.12. Les versions plus anciennes n'ont pas été essayées.

## Licence

[MIT](LICENSE)
