export const CARD_ASPECT = 63 / 88;

const tcgdex = (set, number, lang = "en") =>
  `https://assets.tcgdex.net/${lang}/${set}/${number}/high.png`;

export const SHOWCASE_CARDS = [
  {
    src: tcgdex("me/me04", "088"),
    alt: "Froakie",
    title: "Froakie",
    subtitle: "Chaos Rising",
  },
  {
    src: tcgdex("sv/sv03.5", "166"),
    alt: "Bulbasaur",
    title: "Bulbasaur",
    subtitle: "151",
  },
  {
    src: tcgdex("xy/xy12", "100"),
    alt: "M Venusaur EX",
    title: "M Venusaur EX",
    subtitle: "Evolutions",
  },
  {
    src: tcgdex("swsh/swsh7", "215"),
    alt: "Umbreon VMAX",
    title: "Umbreon VMAX",
    subtitle: "Evolving Skies",
  },
  {
    src: tcgdex("sv/sv04.5", "233"),
    alt: "Gardevoir",
    title: "Gardevoir",
    subtitle: "Paldean Fates",
  },
  {
    src: tcgdex("sv/sv03.5", "181"),
    alt: "Dragonair",
    title: "Dragonair",
    subtitle: "151",
  },
  {
    src: tcgdex("ex/ex3", "97"),
    alt: "Rayquaza ex",
    title: "Rayquaza ex",
    subtitle: "Dragon",
  },
  {
    src: tcgdex("sm/sm12", "241"),
    alt: "Pikachu",
    title: "Pikachu",
    subtitle: "Cosmic Eclipse",
  },
];
