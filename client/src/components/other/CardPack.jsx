import { useEffect, useRef, useState } from "react";

import "./CardPack.css";

const SCENE = "cubic-bezier(0.76, 0, 0.24, 1)";
const OUT = "cubic-bezier(0.22, 1, 0.36, 1)";
const CONFETTI = [
  "#ff4fa3",
  "#ffd23f",
  "#3dd68c",
  "#3c8bff",
  "#a066ff",
  "#ff7a3d",
  "#ffffff",
];

const SLICES = 40;
const STRIP = 0.15;
const BODY = 0.13;

const noise = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const RAG = Array.from({ length: 81 }, (_, i) => {
  const t = i / 80;
  const y = 0.925 + Math.sin(t * 9.3 + 1.2) * 0.025 + (noise(i) - 0.5) * 0.06;
  return { x: t * 100, y: Math.min(0.985, Math.max(0.875, y)) };
});

const pct = (n) => `${n.toFixed(3)}%`;

const STRIP_CLIP = (() => {
  const points = [];
  for (let i = 0; i <= 28; i++) {
    points.push(`${pct((i / 28) * 100)} ${i % 2 ? "20%" : "0%"}`);
  }
  for (let i = RAG.length - 1; i >= 0; i--) {
    points.push(`${pct(RAG[i].x)} ${pct(RAG[i].y * 100)}`);
  }
  return `polygon(${points.join(",")})`;
})();

const BODY_CLIP = (() => {
  const points = RAG.map(
    (p) => `${pct(p.x)} ${pct(((p.y * STRIP - BODY) / (1 - BODY)) * 100)}`,
  );
  for (let i = 28; i >= 0; i--) {
    points.push(`${pct((i / 28) * 100)} ${i % 2 ? "96.3%" : "100%"}`);
  }
  return `polygon(${points.join(",")})`;
})();

const RAG_LINE = RAG.map(
  (p) => `${p.x.toFixed(2)},${(p.y * 100).toFixed(2)}`,
).join(" ");

const SILVER =
  "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 18%, rgba(255,255,255,0) 31%, rgba(0,0,0,0.06) 47%, rgba(255,255,255,0.35) 63%, rgba(255,255,255,0) 78%, rgba(0,0,0,0.05) 92%), linear-gradient(180deg, #f1f2f4, #cfd3d9 40%, #eceef1 58%, #b4bac2)";

const EMBLEM =
  "M50 4 C56 34 66 44 96 50 C66 56 56 66 50 96 C44 66 34 56 4 50 C34 44 44 34 50 4 Z";

function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

export default function CardPack({
  name = "Starter",
  color = "linear-gradient(160deg, #c9a7e4, #a35ecf 55%, #6d3a8f)",
  hint = "Tear along the top to open",
  label = "Tear the pack open to begin",
  revealedLabel = "Your card is ready to fill in.",
  className = "",
  onOpened,
  children,
}) {
  const stage = useRef(null);
  const packEl = useRef(null);
  const strip = useRef(null);
  const slit = useRef(null);
  const mouth = useRef(null);
  const fibres = useRef(null);
  const slices = useRef([]);
  const rays = useRef(null);
  const confetti = useRef(null);
  const revealEl = useRef(null);
  const geo = useRef({ w: 0, h: 0 });
  const pull = useRef(0);
  const tear = useRef(0);
  const busy = useRef(false);
  const [phase, setPhase] = useState("sealed");
  const [said, setSaid] = useState("");

  const pieces = useRef([]);
  const fling = useRef(() => {});

  const burst = (x, y, count, spread = 1) => {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6 * spread;
      const s = 380 + Math.random() * 620;
      pieces.current.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        r: Math.random() * 6,
        vr: (Math.random() - 0.5) * 14,
        w: 5 + Math.random() * 7,
        h: 3 + Math.random() * 5,
        c: CONFETTI[i % CONFETTI.length],
        life: 1,
      });
    }
    fling.current();
  };

  useEffect(() => {
    const canvas = confetti.current;
    const ctx = canvas.getContext("2d");
    let raf = 0;
    let then = performance.now();
    let running = false;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!pieces.current.length) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.current = pieces.current.filter(
        (p) => p.life > 0 && p.y < canvas.clientHeight + 40,
      );
      for (const p of pieces.current) {
        p.vy += 900 * dt;
        p.vx *= Math.exp(-dt * 1.6);
        p.vy *= Math.exp(-dt * 1.2);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        p.life -= dt * 0.3;
        ctx.setTransform(
          dpr * Math.cos(p.r),
          dpr * Math.sin(p.r),
          -dpr * Math.sin(p.r) * Math.cos(p.r * 2),
          dpr * Math.cos(p.r) * Math.cos(p.r * 2),
          p.x * dpr,
          p.y * dpr,
        );
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
    };

    fling.current = () => {
      if (running) return;
      running = true;
      then = performance.now();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      raf = requestAnimationFrame(frame);
    };

    return () => {
      cancelAnimationFrame(raf);
      fling.current = () => {};
    };
  }, []);

  useEffect(() => {
    const el = stage.current;
    const look = { x: 0, y: 0, sx: 0, sy: 0 };
    let raf = 0;
    let then = performance.now();
    let running = false;

    const frame = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const k = 1 - Math.exp(-dt * 5);
      look.sx += (look.x - look.sx) * k;
      look.sy += (look.y - look.sy) * k;
      if (Math.abs(look.x - look.sx) + Math.abs(look.y - look.sy) < 0.002) {
        look.sx = look.x;
        look.sy = look.y;
        running = false;
      } else {
        raf = requestAnimationFrame(frame);
      }
      const p = packEl.current;
      if (p) {
        p.style.setProperty("--ry", `${(look.sx * 14).toFixed(2)}deg`);
        p.style.setProperty("--rx", `${(-look.sy * 10).toFixed(2)}deg`);
        p.style.setProperty("--mx", `${(50 + look.sx * 40).toFixed(1)}%`);
        p.style.setProperty("--my", `${(50 + look.sy * 40).toFixed(1)}%`);
      }
    };

    const wake = () => {
      if (running) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (event) => {
      const b = el.getBoundingClientRect();
      look.x = ((event.clientX - b.left) / b.width) * 2 - 1;
      look.y = ((event.clientY - b.top) / b.height) * 2 - 1;
      wake();
    };

    el.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
    };
  }, []);

  const measure = () => {
    if (strip.current) {
      geo.current = {
        w: strip.current.offsetWidth,
        h: strip.current.offsetHeight,
      };
    }
  };

  const setTear = (p, up = 0) => {
    tear.current = p;
    pull.current = up;
    if (!geo.current.w) measure();
    const { w, h } = geo.current;
    if (!w) return;
    const sw = w / SLICES;
    const front = p * (w + sw);
    const r = w * 0.055;
    const lift = up * 0.8 + p * h * 0.3;
    const lean = Math.min(0.6, p * 0.18 + up / (h * 14));

    for (let i = 0; i < SLICES; i++) {
      const sl = slices.current[i];
      if (!sl) continue;
      const mid = (i + 0.5) * sw;
      const s = front - mid;
      const shades = sl.querySelectorAll("[data-shade]");
      if (s <= 0) {
        if (sl.style.transform) {
          sl.style.transform = "";
          shades.forEach((x) => {
            x.style.opacity = "0";
          });
        }
        continue;
      }
      const th = Math.min(Math.PI, s / r);
      const k = th / Math.PI;
      let x;
      let y;
      let z;
      if (s < Math.PI * r) {
        x = front - r * Math.sin(th);
        y = -lift * k;
        z = r * (1 - Math.cos(th));
      } else {
        const d = s - Math.PI * r;
        x = front + d * Math.cos(lean);
        y = -lift - d * Math.sin(lean);
        z = 2 * r;
      }
      sl.style.transform = `translate3d(${(x - mid).toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateZ(${(-lean * k).toFixed(4)}rad) rotateY(${th.toFixed(4)}rad)`;
      shades[0].style.opacity = (0.5 * Math.sin(th / 2) ** 2).toFixed(3);
      shades[1].style.opacity = (0.45 * Math.cos(th / 2) ** 2).toFixed(3);
    }

    const opened = Math.min(1, front / w);
    const hide = `inset(0 ${((1 - opened) * 100).toFixed(2)}% 0 0)`;
    if (mouth.current) mouth.current.style.clipPath = hide;
    if (fibres.current) fibres.current.style.clipPath = hide;
    if (slit.current) {
      slit.current.style.opacity = String(Math.min(1, p * 1.6));
      slit.current.style.transform = `scaleX(${opened.toFixed(3)})`;
    }
    if (rays.current) rays.current.style.opacity = String(p * 0.35);
  };

  const open = async () => {
    if (busy.current || phase !== "sealed") return;
    busy.current = true;
    setPhase("opening");
    const reduced = reducedMotion();
    const d = (ms) => (reduced ? 1 : ms);
    const st = stage.current;
    const pk = packEl.current;
    const pb = pk.getBoundingClientRect();
    const sb = st.getBoundingClientRect();

    measure();
    const from = tear.current;
    const lifted = pull.current;
    const goal = Math.max(lifted, geo.current.h * 1.4);

    await new Promise((done) => {
      const t0 = performance.now();
      const run = (now) => {
        const t = Math.min(1, (now - t0) / d(640 * (1 - from) + 1));
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        setTear(from + (1 - from) * e, lifted + (goal - lifted) * e);
        if (t < 1) requestAnimationFrame(run);
        else done();
      };
      requestAnimationFrame(run);
    });

    strip.current?.animate(
      [
        { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
        {
          transform: "translate(90px, -240px) rotate(32deg)",
          opacity: 0,
          offset: 1,
        },
      ],
      { duration: d(760), easing: OUT, fill: "forwards" },
    );

    burst(
      pb.left - sb.left + pb.width / 2,
      pb.top - sb.top + pb.height * 0.1,
      120,
    );

    rays.current?.animate(
      [
        { opacity: 0.35, scale: 0.6 },
        { opacity: 0.9, scale: 1.15, offset: 0.3 },
        { opacity: 0, scale: 1.4 },
      ],
      { duration: d(1800), easing: "ease-out", fill: "forwards" },
    );

    await new Promise((resolve) => setTimeout(resolve, d(300)));

    pk.animate(
      [
        { translate: "-50% -50%", rotate: "0deg" },
        {
          translate: `-50% calc(-50% + ${sb.height}px)`,
          rotate: "9deg",
        },
      ],
      { duration: d(900), easing: SCENE, fill: "forwards" },
    );

    setPhase("open");
    setSaid(revealedLabel);
    busy.current = false;
    onOpened?.();
  };

  useEffect(() => {
    if (phase !== "open" || !revealEl.current) return;
    revealEl.current.animate(
      [
        { transform: "scale(0.72) translateY(28px)", opacity: 0 },
        { transform: "scale(1) translateY(0)", opacity: 1 },
      ],
      {
        duration: reducedMotion() ? 1 : 820,
        easing: OUT,
        fill: "both",
      },
    );
  }, [phase]);

  const drag = useRef(null);

  const onDown = (event) => {
    if (phase !== "sealed" || busy.current) return;
    const b = packEl.current.getBoundingClientRect();
    if (event.clientY > b.top + b.height * 0.24) return;
    packEl.current.setPointerCapture(event.pointerId);
    measure();
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      w: b.width,
      moved: false,
    };
  };

  const onMove = (event) => {
    if (!drag.current) return;
    const p = Math.max(
      0,
      Math.min(1, (event.clientX - drag.current.x) / (drag.current.w * 0.8)),
    );
    if (p > 0.02) drag.current.moved = true;
    setTear(
      p,
      Math.max(
        0,
        Math.min(geo.current.h * 4, drag.current.y - event.clientY),
      ) * Math.min(1, p * 6),
    );
    if (p >= 1) {
      drag.current = null;
      open();
    }
  };

  const onUp = () => {
    const dr = drag.current;
    drag.current = null;
    if (!dr) return;
    if (tear.current > 0.55) {
      open();
      return;
    }
    if (!dr.moved) return;
    const from = tear.current;
    const up = pull.current;
    const t0 = performance.now();
    const run = (now) => {
      const t = Math.min(1, (now - t0) / 380);
      setTear(from * (1 - t) ** 2, up * (1 - t) ** 2);
      if (t < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  };

  const foil = {
    background: `radial-gradient(70% 50% at var(--mx,50%) var(--my,40%), rgba(255,255,255,0.45), rgba(255,255,255,0) 60%), repeating-linear-gradient(118deg, rgba(255,255,255,0) 0 9px, rgba(255,255,255,0.07) 10px 11px, rgba(0,0,0,0.05) 12px 14px), linear-gradient(90deg, rgba(0,0,0,0.28), rgba(0,0,0,0) 14%, rgba(0,0,0,0) 86%, rgba(0,0,0,0.3)), ${color}`,
  };

  return (
    <div ref={stage} className={`card-pack${className ? ` ${className}` : ""}`}>
      <div ref={rays} className="card-pack__rays" aria-hidden="true" />

      {phase === "open" && (
        <div ref={revealEl} className="card-pack__reveal">
          {children}
        </div>
      )}

      <button
        ref={packEl}
        type="button"
        className="card-pack__pack"
        aria-label={label}
        disabled={phase !== "sealed"}
        onClick={() => !drag.current?.moved && tear.current < 0.02 && open()}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <span className="card-pack__float">
          <span
            className="card-pack__body"
            style={{ clipPath: BODY_CLIP, ...foil }}
          >
            <span
              ref={mouth}
              className="card-pack__mouth"
              style={{ clipPath: "inset(0 100% 0 0)" }}
            />
            <span className="card-pack__wordmark">
              <span className="card-pack__name">{name}</span>
              <span className="card-pack__count">1 card</span>
            </span>
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              className="card-pack__emblem"
            >
              <defs>
                <linearGradient id="card-pack-metal" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="0.35" stopColor="#c9d2ff" />
                  <stop offset="0.55" stopColor="#ffd6f0" />
                  <stop offset="0.8" stopColor="#9fb0d9" />
                  <stop offset="1" stopColor="#ffffff" />
                </linearGradient>
              </defs>
              <path d={EMBLEM} fill="url(#card-pack-metal)" />
            </svg>
            <span className="card-pack__hint">{hint}</span>
          </span>

          <div ref={slit} className="card-pack__slit" aria-hidden="true" />

          <div
            ref={fibres}
            className="card-pack__fibres"
            aria-hidden="true"
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline
                points={RAG_LINE}
                fill="none"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="bevel"
              />
              <polyline
                points={RAG_LINE}
                fill="none"
                stroke="#fff"
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="bevel"
              />
            </svg>
          </div>

          <div ref={strip} className="card-pack__strip" aria-hidden="true">
            {Array.from({ length: SLICES }, (_, i) => (
              <div
                key={i}
                ref={(node) => {
                  slices.current[i] = node;
                }}
                className="card-pack__slice"
                style={{
                  left: `${(i / SLICES) * 100}%`,
                  width: `${100 / SLICES}%`,
                }}
              >
                <div className="card-pack__facing">
                  <div
                    className="card-pack__sheet"
                    style={{
                      left: `${-i * 100}%`,
                      width: `${SLICES * 100}%`,
                      clipPath: STRIP_CLIP,
                      ...foil,
                    }}
                  >
                    <span className="card-pack__crimp" />
                    <span className="card-pack__shade" data-shade />
                  </div>
                </div>
                <div className="card-pack__backing">
                  <div
                    className="card-pack__sheet"
                    style={{
                      left: `${-i * 100}%`,
                      width: `${SLICES * 100}%`,
                      clipPath: STRIP_CLIP,
                      background: SILVER,
                    }}
                  >
                    <span className="card-pack__shade" data-shade />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </span>
      </button>

      <canvas
        ref={confetti}
        className="card-pack__confetti"
        aria-hidden="true"
      />

      <p className="card-pack__said" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
