import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import Particles from "./components/reactbits/particles/Particles";
import SiteNav from "./components/SiteNav";
import OfflineBanner from "./components/other/OfflineBanner";
import Hero from "./pages/Hero";
import Home from "./pages/Home";
import Browse from "./pages/Browse";
import Card from "./pages/Card";
import Set from "./pages/Set";
import Series from "./pages/Series";
import Pokemon from "./pages/Pokemon";
import Collection from "./pages/Collection";
import Binder from "./pages/Binder";
import Welcome from "./pages/Welcome";
import Account from "./pages/Account";
import { AccountContext, useAccount } from "./account";

const DRAW = 1.4;
const FILL_DELAY = 0.2;
const FILL = Math.max(0.4, DRAW * 0.5);
const TITLE_MS = (DRAW + FILL_DELAY + FILL) * 1000;
const INTRO_MS = 1000;
const STARS_MS = Math.max(0, TITLE_MS - INTRO_MS);
const INTRO_KEY = "pokepository:intro-seen";

function SiteBackground({ show }) {
  const location = useLocation();

  if (!show || location.pathname.startsWith("/card/")) return null;

  return (
    <div className="site-background">
      <Particles
        particleColors={["#f8f6a9", "#ffffff", "#ffffff"]}
        particleCount={200}
        particleSpread={10}
        speed={0.02}
        particleBaseSize={100}
        glow={0.5}
        twinkle={1}
        moveParticlesOnHover
        hoverEffect="parallax"
        sizeRandomness={1}
        shape="circle"
        depthOfField={0}
        connections={false}
        connectionDistance={110}
        particleHoverFactor={0.1}
        hoverRadius={140}
        drift="none"
        driftSpeed={1}
        alphaParticles={false}
        disableRotation={false}
        cameraDistance={20}
        variation={0}
        opacity={1}
        clickBurst={false}
        intro
        lightMode={false}
      />
    </div>
  );
}



async function warmCache() {
  if (!navigator.onLine) return;
  await fetch("/api/stats").catch(() => {});
  const binders = await fetch("/api/binders")
    .then((response) => (response.ok ? response.json() : []))
    .catch(() => []);
  for (const binder of binders) {
    const full = await fetch(`/api/binder/${binder.binder_id}`)
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
    for (const card of full?.cards ?? []) {
      if (!card.image_stem) continue;
      await fetch(`${card.image_stem}/low.webp`).catch(() => {});
      await fetch(`${card.image_stem}/high.png`).catch(() => {});
    }
  }
}

function RequireAccount({ children }) {
  const { user, ready } = useAccount();

  if (!ready) return null;
  if (!user) return <Navigate to="/welcome" replace />;
  return children;
}

function App() {
  const [showStars, setShowStars] = useState(false);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const [introSeen] = useState(() => {
    try {
      return localStorage.getItem(INTRO_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* storage blocked: every visit behaves as the first */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/me")
      .then((response) => response.json())
      .then((data) => {
        if (!alive) return;
        setUser(data.user);
        setReady(true);
        if (data.user) warmCache();
      })
      .catch(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let starsTimer;
    const start = () => {
      starsTimer = setTimeout(() => setShowStars(true), STARS_MS);
    };
    if (document.fonts) document.fonts.ready.then(start);
    else start();
    return () => clearTimeout(starsTimer);
  }, []);

  return (
    <AccountContext.Provider value={{ user, ready, setUser }}>
      <BrowserRouter>
        <SiteBackground show={showStars} />

        <SiteNav />

        <OfflineBanner />

        <Routes>
          <Route path="/" element={<Hero introSeen={introSeen} />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/home" element={<Home />} />
          <Route path="/browse" element={<Browse />} />
          <Route
            path="/collection"
            element={
              <RequireAccount>
                <Collection />
              </RequireAccount>
            }
          />
          <Route
            path="/binder/:id"
            element={
              <RequireAccount>
                <Binder />
              </RequireAccount>
            }
          />
          <Route
            path="/account"
            element={
              <RequireAccount>
                <Account />
              </RequireAccount>
            }
          />
          <Route path="/card/:id" element={<Card />} />
          <Route path="/set/:id" element={<Set />} />
          <Route path="/series/:id" element={<Series />} />
          <Route path="/pokemon/:dexId" element={<Pokemon />} />
        </Routes>
      </BrowserRouter>
    </AccountContext.Provider>
  );
}

export default App;
