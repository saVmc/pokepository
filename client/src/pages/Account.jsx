import { useRef, useState } from "react";

import SpotlightCard from "../components/reactbits/spotlightcard/SpotlightCard";
import { useAccount } from "../account";
import { squareDataUrl } from "../avatar";
import "./Account.css";

export default function Account() {
  const { user, setUser } = useAccount();
  const file = useRef(null);

  const [name, setName] = useState(user?.display_name ?? user?.username ?? "");
  const [avatar, setAvatar] = useState(user?.avatar ?? null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [sending, setSending] = useState(false);

  const trimmed = name.trim();
  const changed =
    trimmed !== (user?.display_name ?? "") || avatar !== (user?.avatar ?? null);

  const pickPhoto = async (event) => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    setError("");
    try {
      setAvatar(await squareDataUrl(chosen));
      setSaved(false);
    } catch (cause) {
      setError(cause.message);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: trimmed, avatar }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "That did not save");
      setUser(data.user);
      setSaved(true);
    } catch (cause) {
      setError(cause.message);
    } finally {
      setSending(false);
    }
  };

  const initial = (trimmed || user?.username || "?").slice(0, 1);

  return (
    <main className="page account">
      <h1 className="page__title">Your account</h1>
      <p className="page__lead">Change your details here!</p>

      <SpotlightCard
        className="account__card"
        theme="dark"
        spotlightColor="#c9a7e4"
        intensity={0.18}
        spotlightSize={280}
        borderGlow={0.7}
        ambient
      >
        <form onSubmit={save}>
          {error && (
            <p className="account__error" role="alert">
              {error}
            </p>
          )}

          <div className="account__photo">
            <span className="account__avatar">
              {avatar ? (
                <img src={avatar} alt="" />
              ) : (
                <span aria-hidden="true">{initial}</span>
              )}
            </span>
            <div className="account__photo-buttons">
              <button
                type="button"
                className="account__pick"
                onClick={() => file.current.click()}
              >
                {avatar ? "Change photo" : "Upload a photo"}
              </button>
              {avatar && (
                <button
                  type="button"
                  className="account__drop"
                  onClick={() => {
                    setAvatar(null);
                    setSaved(false);
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            <input
              ref={file}
              className="account__file"
              type="file"
              accept="image/*"
              onChange={pickPhoto}
            />
          </div>

          <label className="account__field">
            <span>Display name</span>
            <input
              type="text"
              value={name}
              maxLength={40}
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
              placeholder="what we should call you"
            />
          </label>

          <p className="account__username">
            Logging in as <b>{user?.username}</b>
          </p>

          <div className="account__actions">
            <button
              type="submit"
              className="account__save"
              disabled={!trimmed || !changed || sending}
            >
              {sending ? "Saving…" : saved ? "Saved!" : "Save changes"}
            </button>
          </div>
        </form>
      </SpotlightCard>
    </main>
  );
}
