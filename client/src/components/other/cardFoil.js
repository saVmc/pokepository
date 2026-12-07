const FOILS = {
  none: { intensity: 0, edgeSparkle: 0, glare: 0 },
  holo: {
    preset: "rainbow",
    intensity: 0.3,
    edgeSparkle: 0.2,
    glare: 0.08,
    scale: 1,
  },
  illustration: {
    preset: "glitter",
    intensity: 0.2,
    edgeSparkle: 0.15,
    glare: 0.07,
    scale: 1.4,
  },
  ultra: {
    preset: "shards",
    intensity: 0.53,
    edgeSparkle: 0.47,
    glare: 0.12,
    scale: 1.1,
  },
  gold: {
    preset: "gold",
    intensity: 0.63,
    edgeSparkle: 0.6,
    glare: 0.17,
    foilColor: "#ffd76a",
    scale: 1.2,
  },
};

const RARITY_FOIL = {
  "ACE SPEC Rare": "holo",
  "Amazing Rare": "holo",
  "Classic Collection": "holo",
  "Double rare": "holo",
  "Holo Rare": "holo",
  "Holo Rare V": "holo",
  "Holo Rare VMAX": "holo",
  "Holo Rare VSTAR": "holo",
  LEGEND: "holo",
  "Radiant Rare": "holo",
  "Rare Holo": "holo",
  "Rare Holo LV.X": "holo",
  "Rare PRIME": "holo",
  "Illustration rare": "illustration",
  "Black White Rare": "ultra",
  "Full Art Trainer": "ultra",
  "Futuristic Rare": "ultra",
  "Mega Attack Rare": "ultra",
  "One Shiny": "ultra",
  "One Star": "ultra",
  "Pikachu Rare": "ultra",
  "RGB Rare": "ultra",
  "Shiny Ultra Rare": "ultra",
  "Shiny rare": "ultra",
  "Shiny rare V": "ultra",
  "Shiny rare VMAX": "ultra",
  "Special illustration rare": "ultra",
  "Three Star": "ultra",
  "Two Shiny": "ultra",
  "Two Star": "ultra",
  "Ultra Rare": "ultra",
  Crown: "gold",
  "Hyper rare": "gold",
  "Mega Hyper Rare": "gold",
  "Secret Rare": "gold",
};

export function foilFor(card) {
  const tier =
    RARITY_FOIL[card.rarity] ?? (card.variants?.holo ? "holo" : "none");
  return FOILS[tier];
}
