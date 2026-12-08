import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Stepper, { Step } from "../components/reactbits/stepper/Stepper";
import SpotlightCard from "../components/reactbits/spotlightcard/SpotlightCard";
import CardPack from "../components/other/CardPack";
import PasswordStrength from "../components/other/PasswordStrength";
import CircularCarousel from "../components/reactbits/carousel/CircularCarousel";
import StrokeText from "../components/reactbits/stroketext/StrokeText";
import IridescentText from "../components/reactbits/iridescence/IridescentText";
import { SHOWCASE_CARDS, CARD_ASPECT } from "../showcaseCards";
import Folder from "../components/reactbits/folder/Folder";
import { artworkUrl, displayName } from "../api/pokeapi";
import { cardImage } from "../api/tcgdex";
import { useAccount } from "../account";
import "./Welcome.css";

const TOTAL = 4;
const TITLE_FONT_SIZE = 64;
const TITLE_LETTER_SPACING = -2;
const DRAW = 1.4;
const FILL_DELAY = 0.2;
const TITLE_MS = (DRAW + FILL_DELAY + Math.max(0.4, DRAW * 0.5)) * 1000;
const AVATAR_SIZE = 256;
const USERNAME_SHAPE = /^[a-z0-9_]{3,20}$/i;
export const WELCOMED_KEY = "pokepository:welcomed";
const TITLE_TEXT = "Welcome to your Poképository! :D";

function squareDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("That file could not be read"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("That file is not an image"));
      image.onload = () => {
        const side = Math.min(image.width, image.height);
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        canvas
          .getContext("2d")
          .drawImage(
            image,
            (image.width - side) / 2,
            (image.height - side) / 2,
            side,
            side,
            0,
            0,
            AVATAR_SIZE,
            AVATAR_SIZE,
          );
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const TRY_THESE = [
  { dexId: 1, name: "bulbasaur" },
  { dexId: 4, name: "charmander" },
  { dexId: 7, name: "squirtle" },
  { dexId: 25, name: "pikachu" },
  { dexId: 94, name: "gengar" },
  { dexId: 133, name: "eevee" },
  { dexId: 143, name: "snorlax" },
  { dexId: 150, name: "mewtwo" },
  { dexId: 282, name: "gardevoir" },
  { dexId: 448, name: "lucario" },
];

const TUFF_STUFF = [
  "https://assets.tcgdex.net/en/sv/sv03.5/166",
  "https://assets.tcgdex.net/en/me/me01/133",
  "https://assets.tcgdex.net/en/sv/sv07/143",
].map((stem) => ({
  image: cardImage(stem, "low.webp"),
  title: "Bulbasaur",
  alt: "Bulbasaur",
}));

function MiniSearch() {
  const term = useRef(null);
  const [filter, setFilter] = useState("");
  const typed = filter.trim().toLowerCase();
  const shown = typed
    ? TRY_THESE.filter((one) => one.name.includes(typed))
    : TRY_THESE;

  return (
    <div className="welcome__search">
      <div className="card-search__field">
        <svg
          className="card-search__icon"
          viewBox="0 0 16 16"
          width="18"
          height="18"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
        </svg>
        <input
          ref={term}
          className="card-search__input"
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="why don't you try 'bulbasaur'… or 'gardevoir'?"
          aria-label="Try the search"
          autoComplete="off"
        />
        {filter && (
          <button
            type="button"
            className="card-search__clear"
            onClick={() => {
              setFilter("");
              term.current?.focus();
            }}
            aria-label="Clear"
          >
            ×
          </button>
        )}
      </div>

      {shown.length > 0 ? (
        <ul className="poke-grid welcome__results">
          {shown.map((one) => (
            <li key={one.dexId}>
              <span className="poke-tile">
                <img
                  className="poke-tile__art"
                  src={artworkUrl(one.dexId)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width="160"
                  height="160"
                />
                <span className="poke-tile__name">{displayName(one.name)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="welcome__none" role="status">
          Nothing here! The real one has all 1,025 though :o
        </p>
      )}
    </div>
  );
}

function Point({ at, title, children }) {
  return (
    <li>
      <span className="welcome__bullet" aria-hidden="true">
        {at}
      </span>
      <span>
        <b>{title}</b> {children}
      </span>
    </li>
  );
}

export default function Welcome() {
  const navigate = useNavigate();
  const { setUser } = useAccount();
  const file = useRef(null);

  const [mode, setMode] = useState("signup");
  const [step, setStep] = useState(1);
  const [avatar, setAvatar] = useState(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [titleFilled, setTitleFilled] = useState(false);
  const [packOpen, setPackOpen] = useState(false);

  useEffect(() => {
    let timer;
    const start = () => {
      timer = setTimeout(() => setTitleFilled(true), TITLE_MS);
    };
    if (document.fonts) document.fonts.ready.then(start);
    else start();
    return () => clearTimeout(timer);
  }, []);

  const trimmedName = name.trim();
  const trimmedUser = username.trim();
  const canSignUp =
    trimmedName.length > 0 &&
    USERNAME_SHAPE.test(trimmedUser) &&
    password.length >= 8;
  const canLogIn = trimmedUser.length > 0 && password.length > 0;

  const pickPhoto = async (event) => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    try {
      setAvatar(await squareDataUrl(chosen));
      setError("");
    } catch (cause) {
      setError(cause.message);
    }
  };

  const send = async (path, body) => {
    setSending(true);
    setError("");
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Something went wrong");
      setUser({
        user_id: data.user_id,
        username: data.username,
        display_name: data.display_name,
        avatar: data.avatar,
      });
      try {
        localStorage.setItem(WELCOMED_KEY, "1");
      } catch {
        /* oh well the walkthrough just shows again next visit */
      }
      navigate("/home");
    } catch (cause) {
      setError(cause.message);
      setStep(TOTAL);
    } finally {
      setSending(false);
    }
  };

  const signUp = (event) => {
    event.preventDefault();
    if (!canSignUp || sending) return;
    send("/api/signup", {
      username: trimmedUser,
      display_name: trimmedName,
      password,
      avatar,
    });
  };

  const logIn = (event) => {
    event.preventDefault();
    if (!canLogIn || sending) return;
    send("/api/login", { username: trimmedUser, password });
  };

  const swap = (next) => {
    setMode(next);
    setError("");
    setPassword("");
    setStep(1);
  };

  const passwordField = (
    <label className="welcome__field">
      <span>Password</span>
      <input
        type="password"
        value={password}
        autoComplete={mode === "signup" ? "new-password" : "current-password"}
        spellCheck={false}
        placeholder={
          mode === "signup" ? "At least 8 characters" : "Your password"
        }
        onChange={(event) => setPassword(event.target.value)}
      />
    </label>
  );

  const usernameField = (
    <label className="welcome__field">
      <span>Username</span>
      <input
        type="text"
        value={username}
        autoComplete="username"
        spellCheck={false}
        placeholder="what you log in with"
        onChange={(event) => setUsername(event.target.value)}
      />
      {mode === "signup" && (
        <span className="welcome__hint">
          3–20 characters, letters, numbers and underscores only please!
        </span>
      )}
    </label>
  );

  if (mode === "login") {
    return (
      <main className="welcome">
        <div className="welcome__shell">
          <div className="welcome__lede">
            <p className="welcome__kicker">Welcome back!</p>
            <h1 className="welcome__title">Log in to your binders :)</h1>
          </div>

          <SpotlightCard
            className="welcome__login"
            theme="dark"
            spotlightColor="#c9a7e4"
            intensity={0.18}
            spotlightSize={260}
            borderGlow={0.7}
            ambient
          >
            <form onSubmit={logIn}>
              {error && (
                <p className="welcome__error" role="alert">
                  {error}
                </p>
              )}
              {usernameField}
              {passwordField}
              <button
                type="submit"
                className="welcome__submit"
                disabled={!canLogIn || sending}
              >
                {sending ? "Checking…" : "Log in"}
              </button>
            </form>
          </SpotlightCard>

          <p className="welcome__swap">
            Haven&apos;t made one yet??? What are you waiting for?{" "}
            <button type="button" onClick={() => swap("signup")}>
              Take the tour
            </button>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="welcome">
      <div className="welcome__shell">
        <div className="welcome__lede">
          <h1 className="welcome__title" aria-label={TITLE_TEXT}>
            <span className="welcome__swap-title">
              <span
                className={`welcome__swap-layer${titleFilled ? " is-out" : ""}`}
                aria-hidden="true"
              >
                <StrokeText
                  text={TITLE_TEXT}
                  strokeColor="#a35ecf"
                  fillColor="currentColor"
                  fontSize={TITLE_FONT_SIZE}
                  strokeWidth={1.2}
                  letterSpacing={TITLE_LETTER_SPACING}
                  drawDuration={DRAW}
                  fillDelay={FILL_DELAY}
                  trigger="mount"
                />
              </span>
              <span
                className={`welcome__swap-layer${titleFilled ? "" : " is-out"}`}
                aria-hidden="true"
              >
                <IridescentText
                  text={TITLE_TEXT}
                  fontSize={TITLE_FONT_SIZE}
                  letterSpacing={TITLE_LETTER_SPACING}
                  color="#8b769f"
                  speed={0.5}
                  scale={2}
                />
              </span>
            </span>
          </h1>
        </div>

        <Stepper
          step={step}
          onStepChange={(to) => {
            setStep(to);
            setPackOpen(false);
          }}
          indicator="bars"
          theme="dark"
          frame={false}
          width={620}
          backButtonText="Back"
          nextButtonText="Next"
          nextButtonProps={
            step === TOTAL ? { className: "welcome__next-off" } : {}
          }
        >
          <Step title="The idea" key="idea">
            <div className="welcome__step">
              <h2>Hey there!</h2>
              <p>
                Poképository keeps track of your Pokémon card collection, from
                all 21,432 cards in the database, using the power of new
                fandangled PWA tech :] Made by a SWE student who loves Pokemon
                cards, for people who love Pokémon cards!
              </p>

              <div className="welcome__showcase">
                <CircularCarousel
                  items={SHOWCASE_CARDS}
                  preset="cylinder"
                  intro="spin"
                  cardWidth={128}
                  aspectRatio={CARD_ASPECT}
                  curve={0}
                  gap={46}
                  autoplay="step"
                  interval={2.6}
                  speed={10}
                  tilt={0}
                  perspective={1900}
                  momentum={0.42}
                  parallax={0.34}
                  stretch={0.38}
                  frontScale={0.62}
                  frontFalloff={40}
                  cornerRadius={10}
                  fadeColor="#04090f"
                  captions
                />
              </div>
            </div>
          </Step>

          <Step title="Finding cards" key="finding">
            <div className="welcome__step">
              <h2>Finding a card</h2>
              <p>
                To find a card in the main app, navigate over to the{" "}
                <b>Browse</b> tab, essentially your search page. It will look
                like the below! Go on, have a lil play with it
              </p>

              <MiniSearch />
            </div>
          </Step>

          <Step title="Your binders" key="binders">
            <div className="welcome__step">
              <h2>Your binders = your besties</h2>

              <div className="welcome__binder-row">
                <div className="welcome__binder">
                  <Folder
                    mode="book"
                    openOn="hover"
                    label="tuff stuff"
                    color="#3fc96a"
                    items={TUFF_STUFF}
                    size={0.6}
                    draggable={false}
                    zoomOnClick={false}
                  />
                </div>

                <div className="welcome__binder-text">
                  <p>
                    A binder is just a group you make! It can be anything you
                    like. Take a look at some of my fave cards! ⬅️
                  </p>
                  <ul className="welcome__points">
                    <Point at="1" title="Look up stuff!">
                      Don't worry, it's (almost) all here...
                    </Point>
                    <Point at="2" title="Save stuff!">
                      Record the condition and how many copies.
                    </Point>
                    <Point at="3" title="Wishlist stuff!">
                      Mark the ones you&apos;re still hunting for.
                    </Point>
                  </ul>
                </div>
              </div>
            </div>
          </Step>

          <Step title="Your account" key="account">
            <div className="welcome__step">
              <div
                className={`welcome__intro${packOpen ? " is-gone" : ""}`}
                aria-hidden={packOpen}
              >
                <h2>Last thing... we got something for you!</h2>
                <p>
                  Saved a very special pack for you, new user! Go on, open it!!
                  It even has your name on it??!
                </p>
              </div>

              <div className="welcome__stage">
                <CardPack
                  className="welcome__pack"
                  name="for you <3"
                  color="linear-gradient(160deg, #c9a7e4, #a35ecf 55%, #5f2d80)"
                  hint="Tear along the top to open"
                  label="Tear the pack open to get your trainer card"
                  revealedLabel="Your trainer card is ready to fill in."
                  onOpened={() => setPackOpen(true)}
                >
                  <SpotlightCard
                    className="welcome__form"
                    theme="dark"
                    spotlightColor="#c9a7e4"
                    intensity={0.2}
                    spotlightSize={280}
                    borderGlow={0.75}
                    softness={0.75}
                    ambient
                    grain={0.15}
                  >
                    <form onSubmit={signUp}>
                      <div className="welcome__form-head">
                        <h3>LOL its just an account form 😝</h3>
                        <p>Get pranked</p>
                      </div>

                      {error && (
                        <p className="welcome__error" role="alert">
                          {error}
                        </p>
                      )}

                      <div className="welcome__photo">
                        <span className="welcome__avatar">
                          {avatar ? (
                            <img src={avatar} alt="" />
                          ) : (
                            <span aria-hidden="true">+</span>
                          )}
                        </span>
                        <span>
                          <button
                            type="button"
                            className="welcome__photo-pick"
                            onClick={() => file.current.click()}
                          >
                            {avatar ? "Change photo" : "Upload a photo"}
                          </button>
                          <p className="welcome__photo-note">
                            Optional, you dont need one :)
                          </p>
                        </span>
                        <input
                          ref={file}
                          className="welcome__file"
                          type="file"
                          accept="image/*"
                          onChange={pickPhoto}
                        />
                      </div>

                      <label className="welcome__field">
                        <span>Name</span>
                        <input
                          type="text"
                          value={name}
                          autoComplete="name"
                          placeholder="what we should call you"
                          onChange={(event) => setName(event.target.value)}
                        />
                      </label>

                      {usernameField}
                      {passwordField}
                      <PasswordStrength value={password} />

                      <button
                        type="submit"
                        className="welcome__submit"
                        disabled={!canSignUp || sending}
                      >
                        {sending ? "Making your account…" : "Create my account"}
                      </button>
                    </form>
                  </SpotlightCard>
                </CardPack>
              </div>
            </div>
          </Step>
        </Stepper>

        <p className="welcome__swap">
          Just want to log in?{" "}
          <button type="button" onClick={() => swap("login")}>
            Go here instead
          </button>
        </p>
      </div>
    </main>
  );
}
