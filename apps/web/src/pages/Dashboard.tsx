import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Box,
  ChevronRight,
  Code2,
  FolderGit2,
  GitBranch,
  GitFork,
  LayoutGrid,
  LogOut,
  Plus,
  Search,
  Settings,
  Star,
  Users,
} from "lucide-react";
import { api, err, type User } from "../api";
import { Brand, Feedback, Modal } from "../components/UI";
import { templates } from "../../../../packages/shared/templates";
type Card = {
  id: string;
  name: string;
  description: string;
  template: string;
  role: string;
  files: number;
  members: number;
  favorite: number;
  updated: number;
};
export default function Dashboard({
  user,
  logout,
  onUser,
}: {
  user: User;
  logout: () => void;
  onUser: (u: User) => void;
}) {
  const [projects, set] = useState<Card[]>([]),
    [activity, act] = useState<any[]>([]),
    [msg, alert] = useState(""),
    [modal, open] = useState(""),
    [filter, fil] = useState("All projects"),
    [query, search] = useState(""),
    [sort, order] = useState("Recent"),
    [busy, wait] = useState(false),
    [loading, load] = useState(true),
    [git, gfiles] = useState<any[]>([]),
    [chosen, choose] = useState<string[]>([]),
    [revision, rev] = useState(""),
    [refInfo, info] = useState<{ owner: string; repo: string } | null>(null);
  const nav = useNavigate();
  const refresh = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([
        api<Card[]>("/projects"),
        api("/activity"),
      ]);
      set(p);
      act(a);
    } catch (e) {
      alert(err(e));
    } finally {
      load(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  function show(m: string) {
    alert("");
    open(m);
    gfiles([]);
    choose([]);
    info(null);
  }
  const list = projects
    .filter(
      (p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) &&
        (filter !== "Favorites" || p.favorite) &&
        (filter !== "Shared with me" || p.role !== "owner"),
    )
    .sort((a, b) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : Number(b.updated) - Number(a.updated),
    );
  return (
    <div className="dash">
      <aside className="dashRail">
        <Brand />
        <label>WORKSPACE</label>
        {[
          ["All projects", LayoutGrid],
          ["Favorites", Star],
          ["Shared with me", Users],
        ].map(([n, I]) => {
          const Icon = I as typeof Box;
          return (
            <button
              key={String(n)}
              className={filter === n ? "sel" : ""}
              onClick={() => fil(String(n))}
            >
              <Icon size={16} />
              {String(n)}
            </button>
          );
        })}
        <label>RESOURCES</label>
        <Link to="/guide">
          <BookOpen size={16} /> Field guide
        </Link>
        <button onClick={() => show("Settings")}>
          <Settings size={16} /> Settings
        </button>
        <div className="railFoot">
          <span className="avatar violet">{user.name[0]}</span>
          <div>
            <b>{user.name}</b>
            <small>Personal workspace</small>
          </div>
          <button className="icon" onClick={logout} title="Sign out">
            <LogOut size={15} />
          </button>
        </div>
      </aside>
      <main className="dashMain">
        <div className="crumb">
          Workspace <ChevronRight size={13} /> Overview
        </div>
        <div className="dashHead">
          <div>
            <span className="eyebrow">
              <i className="dot" /> WORKSPACE OVERVIEW
            </span>
            <h1>Welcome, {user.name.split(" ")[0]}.</h1>
            <p>Your projects, rooms and recent sessions in one place.</p>
          </div>
          <button
            className="btn primary"
            onClick={() => show("Create project")}
          >
            <Plus size={17} /> New project
          </button>
        </div>
        <div className="metrics">
          {[
            [FolderGit2, "Projects", projects.length],
            [Star, "Favorites", projects.filter((p) => p.favorite).length],
            [
              Users,
              "Shared with you",
              projects.filter((p) => p.role !== "owner").length,
            ],
          ].map(([I, n, v]) => {
            const Icon = I as typeof Box;
            return (
              <article key={String(n)}>
                <span>
                  <Icon size={17} />
                  {String(n)}
                </span>
                <strong>{String(v)}</strong>
              </article>
            );
          })}
        </div>
        <div className="projectHead">
          <h2>{filter}</h2>
          <button
            className="btn ghost small"
            onClick={() => show("Import from GitHub")}
          >
            <GitFork size={15} /> Import
          </button>
          <button className="btn ghost small" onClick={() => show("Join room")}>
            Join room
          </button>
        </div>
        <div className="searchbar">
          <Search size={15} />
          <input
            aria-label="Search projects"
            placeholder="Search projects…"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select
            value={sort}
            aria-label="Sort projects"
            onChange={(e) => order(e.target.value)}
          >
            <option>Recent</option>
            <option>Name</option>
          </select>
        </div>
        {!modal && <Feedback text={msg} />}
        <div className="projectGrid">
          {list.map((p) => (
            <article className="projectCard" key={p.id}>
              <div>
                <span className="projectIcon">
                  <Code2 size={20} />
                </span>
                <button
                  aria-label={"Favorite " + p.name}
                  className="icon"
                  onClick={async () => {
                    try {
                      await api("/projects/" + p.id + "/favorite", "PUT", {
                        favorite: !p.favorite,
                      });
                      await refresh();
                    } catch (e) {
                      alert(err(e));
                    }
                  }}
                >
                  <Star size={16} fill={p.favorite ? "currentColor" : "none"} />
                </button>
              </div>
              <Link to={"/studio/" + p.id}>
                <h3>
                  {p.name} <ArrowUpRight size={16} />
                </h3>
              </Link>
              <p>{p.description || "Private coding project"}</p>
              <small>
                {p.template} · {p.files} files · {p.members} members
              </small>
            </article>
          ))}
        </div>
        {!list.length && (
          <div className="empty">
            <LayersIcon />
            <h3>
              {loading
                ? "Loading projects…"
                : projects.length
                  ? "No matching projects"
                  : "Your first room starts here."}
            </h3>
            <p>
              {projects.length
                ? "Try another search or filter."
                : "Choose a starter template and open your private coding studio."}
            </p>
            {!projects.length && !loading && (
              <button
                className="btn ghost"
                onClick={() => show("Create project")}
              >
                Create a project <ArrowUpRight size={14} />
              </button>
            )}
          </div>
        )}
        <h2>Recent activity</h2>
        {activity.length ? (
          activity.slice(0, 8).map((a) => (
            <div className="activity" key={a.id}>
              <GitBranch size={15} />
              <span>
                {a.author} · {a.action}
              </span>
              <Link to={"/studio/" + a.pid}>{a.project}</Link>
              <small>{new Date(Number(a.created)).toLocaleDateString()}</small>
            </div>
          ))
        ) : (
          <p className="muted">
            Project activity will appear here after your first session.
          </p>
        )}
        <div className="mobileActions">
          <button onClick={() => show("Settings")}>Settings</button>
          <button onClick={logout}>Sign out</button>
        </div>
      </main>
      {modal && (
        <Modal title={modal} close={() => open("")}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              wait(true);
              alert("");
              const b = Object.fromEntries(
                new FormData(e.currentTarget),
              ) as Record<string, string>;
              try {
                if (modal === "Create project") {
                  const p = await api("/projects", "POST", b);
                  nav("/studio/" + p.id);
                } else if (modal === "Join room") {
                  const code = b.code.trim().split("/").pop();
                  const p = await api("/join", "POST", { code });
                  nav("/studio/" + p.id + "?room=" + p.room);
                } else if (modal === "Settings") {
                  await api("/auth/me", "PATCH", {
                    name: b.name,
                    prefs: {
                      theme: b.theme,
                      font: Number(b.font),
                      wrap: b.wrap === "on",
                      level: b.level,
                      goal: b.goal,
                    },
                  });
                  onUser(await api("/auth/me"));
                  open("");
                } else if (modal === "Import from GitHub") {
                  if (refInfo) {
                    if (!chosen.length)
                      throw Error("Select at least one file.");
                    const p = await api("/github/import", "POST", {
                      ...refInfo,
                      branch: revision,
                      paths: chosen,
                    });
                    nav("/studio/" + p.id);
                  } else {
                    const [owner, repo] = b.slug.trim().split("/");
                    const d = await api("/github/browse", "POST", {
                      owner,
                      repo,
                      branch: b.branch || "HEAD",
                    });
                    gfiles(d.files);
                    rev(d.revision);
                    info({ owner, repo });
                  }
                }
              } catch (e) {
                alert(err(e));
              } finally {
                wait(false);
              }
            }}
          >
            {modal === "Create project" && (
              <>
                <label>
                  Project name
                  <input
                    autoFocus
                    name="name"
                    maxLength={80}
                    required
                    placeholder="e.g. Pair programming lab"
                  />
                </label>
                <label>
                  Description
                  <input
                    name="description"
                    maxLength={500}
                    placeholder="What are you building?"
                  />
                </label>
                <label>
                  Starter template
                  <select name="template">
                    {Object.keys(templates).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <p className="muted">
                  A private main room is created with your project.
                </p>
              </>
            )}
            {modal === "Join room" && (
              <label>
                Invitation link or code
                <input name="code" required />
              </label>
            )}
            {modal === "Settings" && (
              <>
                <label>
                  Display name
                  <input name="name" defaultValue={user.name} required />
                </label>
                <label>
                  Theme
                  <select
                    name="theme"
                    defaultValue={user.prefs.theme || "dark"}
                  >
                    <option>dark</option>
                    <option>light</option>
                  </select>
                </label>
                <label>
                  Editor font size
                  <input
                    name="font"
                    type="number"
                    min={11}
                    max={24}
                    defaultValue={user.prefs.font || 14}
                  />
                </label>
                <label className="check">
                  <input
                    name="wrap"
                    type="checkbox"
                    defaultChecked={user.prefs.wrap}
                  />{" "}
                  Word wrap
                </label>
                <label>
                  Skill level
                  <select
                    name="level"
                    defaultValue={user.prefs.level || "Learning"}
                  >
                    <option>Learning</option>
                    <option>Intermediate</option>
                    <option>Experienced</option>
                  </select>
                </label>
                <label>
                  Learning goal
                  <input
                    name="goal"
                    maxLength={120}
                    defaultValue={user.prefs.goal}
                  />
                </label>
              </>
            )}
            {modal === "Import from GitHub" && (
              <>
                <p>
                  Import selected text files from a public repository.
                  CodeTogether has read-only access.
                </p>
                {!refInfo ? (
                  <>
                    <label>
                      Owner/repository
                      <input
                        name="slug"
                        placeholder="owner/repository"
                        pattern="[^/]+/[^/]+"
                        required
                      />
                    </label>
                    <label>
                      Branch or commit
                      <input name="branch" placeholder="HEAD" />
                    </label>
                  </>
                ) : (
                  <div className="scrollbox">
                    {!git.length && <p>No supported text files found.</p>}
                    {git.map((f) => (
                      <label className="check" key={f.path}>
                        <input
                          type="checkbox"
                          checked={chosen.includes(f.path)}
                          disabled={
                            !chosen.includes(f.path) && chosen.length >= 12
                          }
                          onChange={(e) =>
                            choose(
                              e.target.checked
                                ? [...chosen, f.path]
                                : chosen.filter((x) => x !== f.path),
                            )
                          }
                        />
                        {f.path}
                      </label>
                    ))}
                  </div>
                )}
              </>
            )}
            <Feedback text={msg} />
            <button className="btn primary" disabled={busy}>
              {busy
                ? "Working…"
                : modal === "Import from GitHub" && !refInfo
                  ? "Browse files"
                  : modal === "Settings"
                    ? "Save settings"
                    : modal}{" "}
              <ArrowUpRight size={15} />
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
function LayersIcon() {
  return <FolderGit2 size={34} />;
}
