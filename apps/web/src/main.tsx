import {
  Component,
  lazy,
  Suspense,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Account from "./pages/Account";
import { api, err, type User } from "./api";
import { Brand, Feedback, Footer } from "./components/UI";
import "./style.css";
const Dashboard = lazy(() => import("./pages/Dashboard")),
  Studio = lazy(() => import("./pages/Studio"));
class Boundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <main className="wrap">
        <h2>Workspace interrupted.</h2>
        <p>
          Reload to reconnect. Unsynced edits are kept in this browser when
          local storage is available.
        </p>
        <button onClick={() => location.reload()}>Reload</button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Join() {
  const { code } = useParams(),
    nav = useNavigate();
  const [msg, note] = useState(""),
    [busy, wait] = useState(false);
  return (
    <section className="authPage">
      <Brand />
      <div className="authCard">
        <span className="eyebrow">ROOM INVITATION</span>
        <h1>Join this workspace?</h1>
        <p>
          Accept this invitation to become a project member and enter its coding
          room.
        </p>
        <button
          className="btn primary"
          disabled={busy}
          onClick={async () => {
            wait(true);
            try {
              const p = await api("/join", "POST", { code });
              nav("/studio/" + p.id + "?room=" + p.room, { replace: true });
            } catch (e) {
              note(err(e));
            } finally {
              wait(false);
            }
          }}
        >
          Accept invitation
        </button>
        <Feedback text={msg} />
      </div>
    </section>
  );
}
function Guide() {
  return (
    <>
      <header className="wrap guideHead">
        <Brand />
        <Link to="/dashboard">Workspace →</Link>
      </header>
      <main className="wrap guide">
        <span className="eyebrow">DOCUMENTATION / 01</span>
        <h1>Studio field guide.</h1>
        {[
          [
            "01",
            "Create a project",
            "Sign up, choose New project and select a template. Your dashboard shows only projects you own or have joined.",
          ],
          [
            "02",
            "Invite a collaborator",
            "Open a project and choose Invite. Select Editor or Spectator and send the link. A sign-in is required before accepting. Rooms share project files and each room has its own chat.",
          ],
          [
            "03",
            "Edit and restore",
            "Choose a file in the explorer. Changes sync while you type. Save a named checkpoint from Checkpoints. Compare it later and restore it while keeping a recovery copy.",
          ],
          [
            "04",
            "Run and review",
            "Use Web preview for a root HTML, CSS and JavaScript project. Run Code needs an isolated Judge0 provider. CodeMate needs a server-side OpenAI key. Neither sends your files until you choose the action.",
          ],
          [
            "05",
            "Privacy and use",
            "Project members can read project files. Use invitations only with people you trust. Chats and documents are stored by your server operator. Pending edits may remain in this browser. Use the platform only for code you are authorized to share.",
          ],
        ].map(([n, h, d]) => (
          <article key={n}>
            <span>{n}</span>
            <div>
              <h2>{h}</h2>
              <p>{d}</p>
            </div>
          </article>
        ))}
      </main>
      <Footer />
    </>
  );
}
function App() {
  const [user, set] = useState<User | null>(null),
    [loading, load] = useState(true),
    [startup, fail] = useState("");
  const loc = useLocation(),
    nav = useNavigate();
  useEffect(() => {
    api<User>("/auth/me")
      .then(set)
      .catch((e) => {
        if (!err(e).includes("sign in")) fail(err(e));
      })
      .finally(() => load(false));
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = user?.prefs.theme || "dark";
  }, [user]);
  const secure = (el: ReactNode) =>
    loading ? (
      <p className="wrap">Opening workspace…</p>
    ) : startup ? (
      <div className="wrap">
        <p>{startup}</p>
        <button onClick={() => location.reload()}>Retry</button>
      </div>
    ) : user ? (
      el
    ) : (
      <Navigate
        replace
        to={"/login?next=" + encodeURIComponent(loc.pathname)}
      />
    );
  return (
    <Boundary>
      <Suspense fallback={<p className="wrap">Loading studio…</p>}>
        <Routes>
          <Route path="/" element={<Landing signed={!!user} />} />
          <Route path="/account/:kind" element={<Account />} />
          <Route path="/guide" element={<Guide />} />
          {["login", "signup"].map((k) => (
            <Route
              key={k}
              path={"/" + k}
              element={<Auth signup={k === "signup"} onUser={set} />}
            />
          ))}
          <Route
            path="/dashboard"
            element={secure(
              user && (
                <Dashboard
                  user={user}
                  onUser={set}
                  logout={async () => {
                    try {
                      await api("/auth/logout", "POST", {});
                      set(null);
                      nav("/");
                    } catch (e) {
                      window.alert(err(e));
                    }
                  }}
                />
              ),
            )}
          />
          <Route
            path="/studio/:pid"
            element={secure(user && <Studio key={loc.pathname} user={user} />)}
          />
          <Route path="/join/:code" element={secure(<Join />)} />
          <Route
            path="*"
            element={
              <div className="authPage">
                <Brand />
                <h1>Page not found.</h1>
                <Link to="/">Return home</Link>
              </div>
            }
          />
        </Routes>
      </Suspense>
    </Boundary>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
