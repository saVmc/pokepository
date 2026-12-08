import { useEffect, useMemo, useState } from "react";

import "./PasswordStrength.css";

const COMMON =
  /^(?:password|passw0rd|qwerty|letmein|welcome|admin|iloveyou|monkey|dragon|abc123|111111|123123|123456)/i;
const REPEAT = /(.)\1{3,}/;
const SEQUENCE =
  /(?:0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|defg|qwer|wert|erty|asdf)/i;
const SYMBOL = /[!-/:-@[-`{-~]/;

const RULES = [
  { id: "length", label: "12 characters or more", test: (v) => v.length >= 12 },
  {
    id: "case",
    label: "upper and lower case",
    test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  { id: "digit", label: "a number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "a symbol", test: (v) => SYMBOL.test(v) },
];

const LABELS = ["Empty", "Weak", "Fair", "Good", "Strong"];

function toneFor(score) {
  if (score === 0) return "none";
  const ratio = score / RULES.length;
  if (ratio <= 0.34) return "danger";
  if (ratio <= 0.67) return "caution";
  return "safe";
}

export default function PasswordStrength({
  value = "",
  announceDelay = 700,
  className = "",
}) {
  const state = useMemo(() => {
    const met = RULES.map((rule) => rule.test(value));
    const passed = met.filter(Boolean).length;
    const guessable =
      value.length > 0 &&
      (COMMON.test(value) || REPEAT.test(value) || SEQUENCE.test(value));
    const score =
      value.length === 0
        ? 0
        : guessable
          ? 1
          : Math.min(RULES.length, Math.max(1, passed));
    const label = LABELS[Math.min(score, LABELS.length - 1)] ?? "";
    const missing = RULES.filter((rule, at) => !met[at]).map(
      (rule) => rule.label,
    );

    return {
      score,
      label,
      guessable,
      announcement:
        value.length === 0
          ? ""
          : [
              `Password strength ${label.toLowerCase()}.`,
              guessable ? "This is a commonly guessed pattern." : "",
              missing.length === 0
                ? "Everything suggested is covered."
                : `Still worth adding: ${missing.join(", ")}.`,
            ]
              .filter(Boolean)
              .join(" "),
    };
  }, [value]);

  const [announced, setAnnounced] = useState("");

  useEffect(() => {
    const timer = setTimeout(
      () => setAnnounced(state.announcement),
      announceDelay,
    );
    return () => clearTimeout(timer);
  }, [state.announcement, announceDelay]);

  const shown = Math.min(state.score, LABELS.length - 1);

  return (
    <div
      className={`pw-strength${className ? ` ${className}` : ""}`}
      data-tone={toneFor(state.score)}
    >
      <div
        className="pw-strength__meter"
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={RULES.length}
        aria-valuenow={state.score}
        aria-valuetext={state.label}
      >
        {RULES.map((rule, at) => (
          <span className="pw-strength__cell" key={rule.id}>
            <span
              className="pw-strength__fill"
              data-on={at < state.score ? "" : undefined}
              style={{
                transitionDelay: at < state.score ? `${at * 40}ms` : "0ms",
              }}
            />
          </span>
        ))}
      </div>

      <div className="pw-strength__read">
        <span className="pw-strength__labels" aria-hidden="true">
          {LABELS.map((text, at) => (
            <span
              className="pw-strength__label"
              key={text}
              data-on={at === shown ? "" : undefined}
            >
              {text}
            </span>
          ))}
        </span>
        <span
          className="pw-strength__guessable"
          data-on={state.guessable ? "" : undefined}
          aria-hidden="true"
        >
          Commonly guessed
        </span>
      </div>

      <p className="pw-strength__announce" aria-live="polite">
        {announced}
      </p>
    </div>
  );
}
