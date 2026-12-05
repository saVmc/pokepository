import MagicBento from "../components/reactbits/magicbento/MagicBento";
import Carousel from "../components/reactbits/carousel/Carousel";

const ACCENT = "#a35ecf";

const SLIDES = [
  {
    id: "sets",
    title: "Set progress",
    description: "How close you are to finishing a set.",
  },
  {
    id: "pokemon",
    title: "Most collected",
    description: "The Pokémon you own the most cards of!",
  },
  {
    id: "rarity",
    title: "By rarity",
    description: "We know you got a ton of illustration rares >:]",
  },
];

const STATS = (
  <div className="home-stats">
    <span className="home-stats__label">Collection</span>
    <div className="home-stats__row">
      <div className="home-stats__item">
        <span className="home-stats__value">142</span>
        <span className="home-stats__note">cards</span>
      </div>
      <div className="home-stats__item">
        <span className="home-stats__value">87</span>
        <span className="home-stats__note">unique</span>
      </div>
      <div className="home-stats__item">
        <span className="home-stats__value">3</span>
        <span className="home-stats__note">binders</span>
      </div>
    </div>
  </div>
);

const CAROUSEL = (
  <div className="home-carousel">
    <Carousel
      items={SLIDES}
      baseWidth="100%"
      aspectRatio={1.15}
      frame={false}
      effect="fade"
      indicator="dots"
      loop
      theme="dark"
    />
  </div>
);

const TILES = [
  {
    id: "binders",
    label: "Collection",
    title: "Recent binders",
    description: "The name says it all no?",
    colSpan: 2,
    rowSpan: 2,
  },
  {
    id: "account",
    label: "Account",
    title: "Something here",
    description: "just a little something something",
  },
  { id: "totals", content: STATS },
  {
    id: "added",
    label: "Library",
    title: "Recently added",
    description: "The latest cards you added to your collection",
    colSpan: 2,
    rowSpan: 3,
  },
  {
    id: "types",
    label: "By type",
    title: "Type split",
    description: "Which type you looove",
  },
  { id: "progress", content: CAROUSEL, rowSpan: 2 },
];

export default function Home() {
  return (
    <main className="page">
      <h1 className="page__title">Hey, saVmc!</h1>
      <p className="page__lead">gotta cache 'em all!</p>

      <MagicBento
        items={TILES}
        columns={3}
        rowHeight={180}
        gap={14}
        radius={20}
        glowColor={ACCENT}
        theme="dark"
        enableStars={false}
        enableSpotlight
        enableBorderGlow
        spotlightRadius={420}
        clickEffect
      />
    </main>
  );
}
