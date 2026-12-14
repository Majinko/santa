import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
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
  Shuffle,
  Snowflake,
  Sparkles,
  Star,
  TreePine,
  UserRound,
  X,
} from "lucide-react";
import { participants, type Assignment, type Participant } from "./draw";
import { unseal, type Invitation } from "./links";
import { invitations, readInvitations, storageKey } from "./storage";
import "./style.css";

const emblems = [
  TreePine,
  Snowflake,
  Star,
  Gift,
  Bell,
  CandyCane,
  Sparkles,
  MoonStar,
];
const tones = ["sage", "ice", "gold", "rose", "gold", "sage", "rose", "ice"];

function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="modal-title" onCancel={close}>
      <button className="dismiss" aria-label="Zavrieť" onClick={close}>
        <X size={20} />
      </button>
      <h2 id="modal-title">{title}</h2>
      {children}
    </dialog>
  );
}

function Organizer() {
  const [entries, setEntries] = useState<Invitation[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [manual, setManual] = useState<Invitation | null>(null);
  const [copied, setCopied] = useState<Participant | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const fail =
    "Odkazy sa nepodarilo načítať alebo uložiť. Skontroluj, či používaš HTTPS alebo localhost a či má prehliadač povolené miestne úložisko.";
  useEffect(() => {
    let active = true;
    invitations()
      .then((result) => {
        if (active) setEntries(result);
      })
      .catch(() => {
        if (active) setError(fail);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    function sync(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return;
      setCopied(null);
      setManual(null);
      try {
        setEntries(readInvitations(event.newValue || "null"));
        setError("");
      } catch {
        setEntries([]);
        setError("Uložené odkazy už nie sú dostupné. Spusti nové žrebovanie.");
      }
    }
    window.addEventListener("storage", sync);
    return () => {
      active = false;
      clearTimeout(timer.current);
      window.removeEventListener("storage", sync);
    };
  }, []);

  async function redraw() {
    setConfirm(false);
    setBusy(true);
    setCopied(null);
    setError("");
    try {
      setEntries(await invitations(true));
    } catch {
      setError(fail);
    } finally {
      setBusy(false);
    }
  }
  function url(entry: Invitation) {
    return location.origin + location.pathname + entry.fragment;
  }
  async function copy(entry: Invitation) {
    try {
      await navigator.clipboard.writeText(url(entry));
      clearTimeout(timer.current);
      setCopied(entry.giver);
      timer.current = setTimeout(() => setCopied(null), 2400);
    } catch {
      setManual(entry);
    }
  }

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
            Každý má svojho tajného Santu. Pošli účastníkom
            <br className="desktop-break" /> osobné odkazy a nechaj ich rozbaliť
            prekvapenie.
          </p>
          <button
            className="primary"
            disabled={busy}
            onClick={() => setConfirm(true)}
          >
            <Shuffle size={17} />
            {busy ? "Pripravujem odkazy…" : "Nové žrebovanie"}
          </button>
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
            {busy
              ? "Príprava odkazov"
              : entries.length
                ? "Odkazy pripravené"
                : "Odkazy nedostupné"}
          </span>
        </div>
        <p className="section-note">
          Skopíruj odkaz a pošli ho súkromne danému účastníkovi.
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {participants.map((name, i) => {
            const Icon = emblems[i],
              entry = entries[i],
              done = copied === name;
            return (
              <li key={name} className="person flex items-center">
                <span className={"avatar " + tones[i]}>
                  <Icon size={22} strokeWidth={1.6} />
                </span>
                <span className="person-name">{name}</span>
                <button
                  disabled={!entry || busy}
                  className={"copy " + (done ? "copied" : "")}
                  aria-label={"Kopírovať odkaz pre " + name}
                  onClick={() => copy(entry)}
                >
                  {done ? <Check size={15} /> : <Copy size={15} />}
                  {done ? "Skopírované" : "Kopírovať odkaz"}
                </button>
              </li>
            );
          })}
        </ul>
        <span className="sr-only" role="status">
          {copied && "Odkaz bol skopírovaný."}
        </span>
      </section>
      <div className="privacy flex items-center justify-center gap-2">
        <LockKeyhole size={14} />
        <span>Výsledok je zašifrovaný v osobnom odkaze každého účastníka.</span>
      </div>
      {confirm && (
        <Modal title="Spustiť nové žrebovanie?" close={() => setConfirm(false)}>
          <p>
            Vytvoria sa nové dvojice aj odkazy. Staré odkazy stále otvoria
            pôvodné výsledky, preto po novom žrebovaní pošli všetkým nové
            odkazy.
          </p>
          <div className="actions">
            <button
              className="secondary"
              autoFocus
              onClick={() => setConfirm(false)}
            >
              Zrušiť
            </button>
            <button className="primary" onClick={redraw}>
              <Shuffle size={16} />
              Žrebovať znova
            </button>
          </div>
        </Modal>
      )}
      {manual && (
        <Modal
          title={"Osobný odkaz · " + manual.giver}
          close={() => setManual(null)}
        >
          <p>
            Prehliadač nepovolil kopírovanie. Označ a skopíruj celý osobný
            odkaz.
          </p>
          <input
            aria-label="Osobný odkaz"
            readOnly
            value={url(manual)}
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
          />
        </Modal>
      )}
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
          : result ? result.giver + ", máš tu darček" : "Vianočný darček"}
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
              {fragment ? "Účastník" : "Organizátor"}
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
          <Organizer />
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
