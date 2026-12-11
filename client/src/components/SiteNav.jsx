import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import GooeyNav from "./reactbits/gooeynav/GooeyNav";
import Iridescence from "./reactbits/iridescence/Iridescence";
import SpecularButton from "./reactbits/specularbutton/SpecularButton";
import AddCardDialog from "./other/AddCardDialog";
import { useAccount } from "../account";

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
  const [adding, setAdding] = useState(false);
  const { user, setUser } = useAccount();

  if (location.pathname === "/" || location.pathname === "/welcome") {
    return null;
  }

  const forgetCachedSession = async () => {
    if (!("caches" in window)) return;
    const names = await caches.keys();
    await Promise.all(
      names.map((name) => caches.open(name).then((cache) => cache.delete("/api/me"))),
    );
  };

  const signOut = () => {
    fetch("/api/logout", { method: "POST" })
      .catch(() => {})
      .then(forgetCachedSession)
      .catch(() => {})
      .finally(() => {
        setUser(null);
        navigate("/welcome");
      });
  };

  const active = ITEMS.findIndex((item) =>
    item.match.some((prefix) => location.pathname.startsWith(prefix)),
  );

  const shown = user?.display_name || user?.username || "";
  const onAccount = location.pathname === "/account";

  return (
    <div className="site-nav">
      {user && (
        <div className="site-nav__account">
          <button
            type="button"
            className="site-nav__who"
            onClick={() => navigate(onAccount ? "/home" : "/account")}
            title={onAccount ? "Back to the home page" : "Edit your profile"}
          >
            <span className="site-nav__face">
              {user.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                <span aria-hidden="true">{shown.slice(0, 1)}</span>
              )}
            </span>
            <span className="site-nav__name">{shown}</span>
          </button>
          <button type="button" className="site-nav__out" onClick={signOut}>
            Log out
          </button>
        </div>
      )}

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
          onClick={() => setAdding(true)}
        >
          Quick Add Card
        </SpecularButton>
      </div>

      <AddCardDialog
        key={adding ? "quick" : "idle"}
        mode={adding ? "quick" : null}
        onClose={() => setAdding(false)}
      />

    </div>
  );
}
