import { useState } from "react";
import { useParams } from "react-router-dom";

import CardStats from "../components/other/CardStats";
import Beams from "../components/reactbits/beams/Beams";
import { TYPES } from "../components/other/cardTypes";

const FALLBACK = "#8b769f";

export default function Card() {
  const { id } = useParams();
  const [types, setTypes] = useState([]);

  const palette = types.map((type) => TYPES[type]?.colour).filter(Boolean);
  const [first = FALLBACK, second = first] = palette;

  return (
    <main className="page card-page">
      <div className="card-page__beams" aria-hidden="true">
        <Beams
          color={first}
          colorTwo={second}
          beamWidth={320}
          rotation={31}
          speed={0.55}
          glow={0.25}
          waveLength={336}
          depth={0.95}
          twist={0.1}
          grain={0.7}
          fillLight={0.75}
          variation={8}
          mouseInteraction={true}
          mouseStrength={0.1}
          opacity={0.3}
        />
      </div>

      <CardStats id={id} onTypes={setTypes} />
    </main>
  );
}
