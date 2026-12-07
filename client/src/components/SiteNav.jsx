import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GooeyNav from "./reactbits/gooeynav/GooeyNav";
import Iridescence from "./reactbits/iridescence/Iridescence";
import SpecularButton from "./reactbits/specularbutton/SpecularButton";
import Stepper, { Step } from "./reactbits/stepper/Stepper";
import BorderGlow from "./reactbits/borderglow/BorderGlow";

const ITEMS = [
  { label: "Home", to: "/home", match: ["/home"] },
  {
    label: "Browse",
    to: "/browse",
    match: ["/browse", "/series", "/set", "/pokemon", "/card"],
  },
  {
    label: "Collection",
    to: "/collection",
    match: ["/collection", "/binder"],
  },
];

export default function SiteNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const addDialog = useRef(null);
  const [run, setRun] = useState(0);

  if (location.pathname === "/") return null;

  const active = ITEMS.findIndex((item) =>
    item.match.some((prefix) => location.pathname.startsWith(prefix)),
  );

  return (
    <div className="site-nav">
      <GooeyNav
        items={ITEMS.map(({ label }) => ({ label }))}
        activeIndex={active}
        onChange={(index) => navigate(ITEMS[index].to)}
        theme="dark"
        size="md"
        frame
        color="#8b769f"
        particleCount={10}
        spread={34}
        animationTime={600}
        timeVariance={100}
        gooeyness={0.6}
        wobble={0.45}
        hoverEffect
        fill={<Iridescence color="#8b769f" speed={0.5} scale={2} />}
      />

      <div className="site-nav__add">
        <SpecularButton
          size="sm"
          radius={14}
          tint="#a35ecf"
          tintOpacity={0.06}
          textColor="#f5f5f5"
          lineColor="#c47ddd"
          baseColor="#5b4b6b"
          proximity={200}
          onClick={() => {
            setRun((count) => count + 1);
            addDialog.current.showModal();
          }}
        >
          Quick Add Card
        </SpecularButton>
      </div>

      <dialog
        ref={addDialog}
        className="add-dialog"
        onClick={(event) => {
          if (event.target === addDialog.current) addDialog.current.close();
        }}
      >
        <BorderGlow
          key={run}
          className="add-dialog__glow"
          animated
          borderRadius={24}
          backgroundColor="#181425"
          glowColor="282 60 74"
          glowRadius={30}
          glowIntensity={0.65}
          fillOpacity={0.28}
          coneSpread={22}
          edgeSensitivity={50}
          colors={["#a35ecf", "#c47ddd", "#6f5a9c"]}
        >
          <Stepper
            frame={false}
            theme="dark"
            accentColor="#a35ecf"
            backButtonText="Back"
            nextButtonText="Continue"
            completeButtonText="Add to binder"
            onFinalStepCompleted={() => addDialog.current.close()}
          >
            <Step title="Pokémon">
              <h3>Which Pokémon?</h3>
              <p>Putting the name on the card is easiest :)</p>
            </Step>
            <Step title="Set">
              <h3>Which set?</h3>
              <p>If you don't know, find the card in 'Browse'.</p>
            </Step>
            <Step title="Condition">
              <h3>What condition?</h3>
              <p>Cmon be honest! No point in lying to yourself :]</p>
            </Step>
            <Step title="Binder">
              <h3>Which binder?</h3>
              <p>Which binder gets the honour of holding your new card?</p>
            </Step>
          </Stepper>
        </BorderGlow>
      </dialog>
    </div>
  );
}
