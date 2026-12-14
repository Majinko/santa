import {
  useEffect,
  useState,
  type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  CandyCane,
  Check,
  Copy,
  Gift,
  LockKeyhole,
  MoonStar,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
  UserRound,
} from "lucide-react";
import { participants, type Assignment } from "./draw";
import { unseal, type Invitation } from "./links";
import { readInvitations, storageKey } from "./storage";
import "./style.css";

const emblems = [
  TreePine,
  Snowflake,
  Star,
  Gift,
  Bell,
  CandyCane,
  Check,
  Copy,
  Sparkles,
  MoonStar,
];
const tones = ["sage", "ice", "gold", "rose", "gold", "sage", "rose", "ice"];

function savedDraw() {
  try {
    const raw = localStorage.getItem(storageKey);
    return { entries: raw === null ? [] : readInvitations(raw), error: "" };
  } catch {
    return { entries: [], error: "Uložené odkazy sa v tomto prehliadači nepodarilo načítať." };
  }
}

function CopyLink({ entry }: { entry: Invitation }) {
  const [status, setStatus] = useState<"ready" | "copied" | "manual">("ready");
  const url = location.origin + location.pathname + entry.fragment;
  useEffect(() => {
    if (status !== "copied") return;
    const timer = setTimeout(() => setStatus("ready"), 2400);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="ml-auto min-w-0 text-right">
      <button className="copy" aria-label={`Kopírovať odkaz – ${entry.giver}`} onClick={copy}>
        {status === "copied" ? <Check size={15} /> : <Copy size={15} />}
        <span aria-live="polite">{status === "copied" ? "Skopírované" : "Kopírovať odkaz"}</span>
      </button>
      {status === "manual" && (
        <label className="mt-2 block text-xs">Skopíruj odkaz ručne
          <input className="mt-1 block w-full" readOnly autoFocus value={url}
            onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}

function Home() {
  const [{ entries, error }, setSaved] = useState(savedDraw);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setSaved(savedDraw());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow flex items-center gap-2">
            <Sparkles size={15} /> Vianočné žrebovanie
          </div>
          <h1>
            Secret Santa <em>2026</em>
          </h1>
          <p>
            Každý už má svojho tajného Santu. Otvor osobný odkaz zo správy
            <br className="desktop-break" /> a rozbaľ svoje prekvapenie.
          </p>
        </div>
      </section>
      <section className="people" aria-labelledby="participants-heading">
        <div className="section-top flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 id="participants-heading">Účastníci</h2>
            <span className="count">{participants.length}</span>
          </div>
          <span className="status">
            <i />
            Odkazy rozoslané
          </span>
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <p className="section-note">
          {entries.length
            ? "Pôvodný odkaz môžeš znova skopírovať a súkromne poslať."
            : "Na opätovné kopírovanie otvor stránku v prehliadači, v ktorom prebehlo žrebovanie."}
        </p>
        <ul className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          {participants.map((name, i) => {
            const Icon = emblems[i];
            return (
              <li key={name} className="person flex items-center">
                <span className={"avatar " + tones[i]}>
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <span className="person-name">{name}</span>
                {entries[i] && <CopyLink key={entries[i].fragment} entry={entries[i]} />}
              </li>
            );
          })}
        </ul>
      </section>
      <div className="privacy flex items-center justify-center gap-2">
        <LockKeyhole size={14} />
        <span>Výsledok je zašifrovaný v osobnom odkaze každého účastníka.</span>
      </div>
    </>
  );
}

function Recipient({ fragment }: { fragment: string }) {
  const [result, setResult] = useState<Assignment | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  useEffect(() => {
    let active = true;
    unseal(fragment)
      .then((value) => {
        if (active) setResult(value);
      })
      .catch(() => {
        if (active) setInvalid(true);
      });
    return () => {
      active = false;
    };
  }, [fragment]);
  useEffect(() => {
    if (phase !== "opening") return;
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 850;
    const timer = setTimeout(() => setPhase("open"), delay);
    return () => clearTimeout(timer);
  }, [phase]);
  if (invalid)
    return (
      <section className="recipient">
        <Gift className="mx-auto" size={40} />
        <h1>Neplatný odkaz</h1>
        <p>Požiadaj organizátora, aby ti znova poslal celý osobný odkaz.</p>
      </section>
    );
  return (
    <section className={"recipient " + phase}>
      <div className="eyebrow flex items-center justify-center gap-2">
        <Sparkles size={15} />
        Tvoj Secret Santa 2026
      </div>
      <h1>
        {phase === "open" && result
          ? `Krásne Vianoce, ${result.giver}!`
          : result ? `${result.giver}, koho tento rok obdaruješ?` : "Vianočný darček"}
      </h1>
      <p>
        {phase === "open"
          ? "Pod stromčekom nájde darček od teba…"
          : "Každý z nás pripraví jeden darček a jeden dostane. Rozbaľ ten na obrazovke potajme a zistíš, pre koho budeš tento rok tajným Santom."}
      </p>
      <div className="gift-stage">
        <button
          className="wrapped"
          aria-label="Rozbaliť vianočný darček"
          disabled={!result || phase !== "closed"}
          onClick={() => setPhase("opening")}
        >
          <span className="box-body" />
          <span className="box-lid">
            <i />
            <b />
          </span>
        </button>
        <div className="reveal" aria-live="polite">
          {phase === "open" && (
            <>
              <span className="wish-seal" aria-hidden="true"><Star size={16} /></span>
              <strong>{result?.recipient}</strong>
            </>
          )}
        </div>
      </div>
      {phase !== "open" && (
        <button
          className="primary"
          disabled={!result || phase === "opening"}
          onClick={() => setPhase("opening")}
        >
          <Gift size={18} />
          {phase === "opening" ? "Rozbaľujem…" : "Rozbaliť darček"}
        </button>
      )}
      {phase === "open" && (
        <div>
          <p className="wish-note">
            Spomeň si, čo má tento človek rád. Možno ho najviac poteší drobnosť,
            ktorej rozumiete len vy dvaja. A kým chystáš prekvapenie,
            niekto z našej osmičky chystá jedno aj pre teba.
          </p>
          <p className="secret mt-3">
            <LockKeyhole size={15} className="shrink-0" aria-hidden="true" />
            Nikomu neprezraď, koho obdaruješ. Nech je to prekvapenie!
          </p>
        </div>
      )}
    </section>
  );
}

function App() {
  const [fragment, setFragment] = useState(location.hash);
  const [snow, setSnow] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const changed = () => setFragment(location.hash);
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  return (
    <>
      <header>
        <div className="shell header-inner flex items-center justify-between">
          <div className="brand flex items-center gap-3">
            <span className="brand-icon">
              <Gift size={22} strokeWidth={1.6} />
            </span>
            Secret Santa
          </div>
          <div className="header-controls flex items-center">
            <span className="mode">
              <UserRound size={15} />
              {fragment ? "Účastník" : "Prehľad"}
            </span>
            <button
              className={"snow-toggle " + (snow ? "enabled" : "")}
              onClick={() => setSnow(!snow)}
              aria-pressed={snow}
              aria-label="Sneženie"
              title={snow ? "Vypnúť sneženie" : "Zapnúť sneženie"}
            >
              <Snowflake size={18} />
            </button>
          </div>
        </div>
      </header>
      {snow && (
        <div className="snow" aria-hidden="true">
          {Array.from({ length: 38 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  left: ((i * 43.27) % 100) + "%",
                  "--size": 1 + (i % 3) + "px",
                  animationDelay: -(i * 3.7) + "s",
                  animationDuration: 14 + (i % 11) + "s",
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      <main className="shell">
        {fragment ? (
          <Recipient key={fragment} fragment={fragment} />
        ) : (
          <Home />
        )}
      </main>
      <footer className="shell flex items-center justify-center gap-4">
        <span />
        <Snowflake size={16} />
        <span />
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
