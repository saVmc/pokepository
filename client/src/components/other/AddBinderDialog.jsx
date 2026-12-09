import { useEffect, useRef, useState } from "react";

import Stepper, { Step } from "../reactbits/stepper/Stepper";
import BorderGlow from "../reactbits/borderglow/BorderGlow";
import Folder from "../reactbits/folder/Folder";
import { TYPES } from "./cardTypes";

const COLOURS = Object.entries(TYPES).map(([name, type]) => ({
  name,
  colour: type.colour,
}));

const KINDS = [
  { value: "collection", label: "Collection", colour: "#35c759" },
  { value: "wishlist", label: "Wishlist", colour: "#ffd76a" },
];

export default function AddBinderDialog({ open, onClose, onCreated }) {
  const dialog = useRef(null);
  const [name, setName] = useState("");
  const [pick, setPick] = useState(COLOURS[4]);
  const [kind, setKind] = useState("collection");
  const [madeId, setMadeId] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) dialog.current.showModal();
  }, [open]);

  const close = () => dialog.current.close();
  const trimmed = name.trim();

  const submit = () => {
    setStatus("saving");
    setError("");
    fetch("/api/binders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: trimmed,
        colour: pick.colour,
        symbol: pick.name.toLowerCase(),
        kind,
      }),
    })
      .then((reply) =>
        reply
          .json()
          .catch(() => ({}))
          .then((data) => {
            if (!reply.ok) {
              throw new Error(data.error ?? `Request failed (${reply.status})`);
            }
            return data;
          }),
      )
      .then((data) => {
        setMadeId(data.binder_id);
        setStatus("saved");
      })
      .catch((cause) => {
        setError(cause.message);
        setStatus("error");
      });
  };

  const nameStep = (
    <Step title="Name" key="name">
      <h3>What are you gonna call it?</h3>
      <div className="add-binder__field">
        <input
          type="text"
          value={name}
          maxLength={40}
          placeholder="tuff stuff (or whatever...)"
          aria-label="Binder name"
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <ul className="add-binder__kinds">
        {KINDS.map((entry) => (
          <li key={entry.value}>
            <button
              type="button"
              className="add-binder__kind"
              aria-pressed={entry.value === kind}
              style={{ "--kind-colour": entry.colour }}
              onClick={() => setKind(entry.value)}
            >
              {entry.label}
            </button>
          </li>
        ))}
      </ul>
    </Step>
  );

  const colourStep = (
    <Step title="Colour" key="colour">
      <h3>And what colour?</h3>
      <p>They're the energy colours, if you were wondering</p>
      <div className="add-binder__preview">
        <Folder
          mode="book"
          openOn="hover"
          label={trimmed || "Untitled"}
          color={pick.colour}
          items={[]}
          size={0.7}
          draggable={false}
          zoomOnClick={false}
        />
      </div>
      <ul className="add-binder__colours">
        {COLOURS.map((entry) => (
          <li key={entry.name}>
            <button
              type="button"
              className="add-binder__colour"
              aria-pressed={entry.colour === pick.colour}
              aria-label={entry.name}
              title={entry.name}
              style={{ "--binder-colour": entry.colour }}
              onClick={() => setPick(entry)}
            />
          </li>
        ))}
      </ul>
    </Step>
  );

  return (
    <dialog
      ref={dialog}
      className="add-dialog"
      onClose={() => {
        onClose();
        if (status === "saved") onCreated(madeId);
      }}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
    >
      <BorderGlow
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
        colors={[pick.colour, "#c47ddd", "#6f5a9c"]}
      >
        {status === "saved" ? (
          <div className="add-card__done">
            <h3>Made {trimmed}</h3>
            <p>It is sitting in your collection now, go and fill it up!</p>
            <button type="button" className="add-card__close" onClick={close}>
              Done
            </button>
          </div>
        ) : (
          <Stepper
            frame={false}
            width={560}
            theme="dark"
            accentColor={pick.colour}
            backButtonText="Back"
            nextButtonText="Continue"
            completeButtonText={status === "saving" ? "Making…" : "Make binder"}
            disableStepIndicators
            onFinalStepCompleted={submit}
            nextButtonProps={trimmed ? {} : { disabled: true }}
          >
            {[nameStep, colourStep]}
          </Stepper>
        )}

        {status === "error" && (
          <p className="add-card__error" role="alert">
            {error}
          </p>
        )}
      </BorderGlow>
    </dialog>
  );
}
