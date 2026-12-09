import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  lazy,
  Suspense,
  useRef,
} from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  ArrowLeft,
  ArrowUpRight,
  BookMarked,
  ChevronRight,
  Code2,
  Command,
  Download,
  File,
  FilePlus2,
  Folder,
  FolderPlus,
  History,
  LayoutList,
  Maximize2,
  MessageSquare,
  PanelLeft,
  Play,
  Plus,
  Send,
  Share2,
  Sparkles,
  Timer,
  Users,
  X,
  Monitor,
} from "lucide-react";
import { zipSync, strToU8 } from "fflate";
import Board from "../components/Board";
import Practice from "../components/Practice";
import { api, err, type User, type Project, type FileEntry } from "../api";
import { lang } from "../../../../packages/shared/templates";
import { Modal, Feedback } from "../components/UI";
import {
  Runner,
  Assistant,
  History as Versions,
  Preview,
  TaskBoard,
  download,
} from "../components/Tools";
const Editor = lazy(() => import("../components/Editor"));
type Member = {
  sid: string;
  name: string;
  color: string;
  role: string;
  fid: string;
};
type Msg = { id: string; name: string; body: string; created: number };
export default function Studio({ user }: { user: User }) {
  const { pid } = useParams(),
    [q, qs] = useSearchParams(),
    [p, set] = useState<Project | null>(null),
    [fid, choose] = useState(""),
    [tabs, tab] = useState<string[]>([]),
    [room, roomSet] = useState(q.get("room") || ""),
    [modal, open] = useState(""),
    [msg, note] = useState(""),
    [status, save] = useState("Connecting…"),
    [people, pres] = useState<Member[]>([]),
    [chat, say] = useState<Msg[]>([]),
    [right, side] = useState(window.innerWidth > 740),
    [left, tree] = useState(window.innerWidth > 740),
    [prompt, search] = useState(""),
    [invite, url] = useState(""),
    [busy, wait] = useState(false),
    [focus, until] = useState(0),
    [clock, tick] = useState(Date.now()),
    [snips, snippets] = useState<any[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const s = useMemo(() => io({ autoConnect: false }), [pid]);
  const load = useCallback(async () => {
    try {
      const d = await api<Project>("/projects/" + pid);
      set(d);
      roomSet((r) => (d.rooms.some((x) => x.id === r) ? r : d.rooms[0].id));
      choose((f) =>
        d.files.some((x) => x.id === f)
          ? f
          : d.files.find((x) => x.kind === "file")?.id || "",
      );
    } catch (e) {
      note(err(e));
    }
  }, [pid]);
  useEffect(() => {
    void load();
    const goOffline = () => {
      s.disconnect();
      pres([]);
    };
    const goOnline = () => {
      s.connect();
    };
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    if (navigator.onLine) goOnline();
    const m = (v: Msg) =>
      say((cur) =>
        cur.some((i) => i.id === v.id) ? cur : [...cur, v].slice(-250),
      );
    s.on("message", m)
      .on("presence", pres)
      .on("tree", load)
      .on("connect_error", (e) => save(e.message));
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
      s.removeAllListeners();
      s.disconnect();
    };
  }, [s, load]);
  useEffect(() => {
    if (!room) return;
    let alive = true;
    const enter = () =>
      s.emit("enter", { room }, (r: any) => {
        if (r.error) note(r.error);
      });
    if (!fid) {
      if (s.connected) enter();
      s.on("connect", enter);
    }
    const history = () =>
      api("/projects/" + pid + "/chat/" + room)
        .then((rows) => {
          if (alive)
            say((current) =>
              [
                ...new Map(
                  [...rows, ...current].map((x) => [x.id, x]),
                ).values(),
              ].sort((a, b) => Number(a.created) - Number(b.created)),
            );
        })
        .catch((e) => note(err(e)));
    say([]);
    void history();
    s.on("connect", history);
    return () => {
      alive = false;
      s.off("connect", enter);
      s.off("connect", history);
    };
  }, [pid, room, s, !!fid]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [chat]);
  useEffect(() => {
    if (fid) tab((t) => (t.includes(fid) ? t : [...t, fid]));
  }, [fid]);
  useEffect(() => {
    if (!focus) return;
    const i = setInterval(() => {
      tick(Date.now());
      if (Date.now() >= focus) {
        until(0);
        note("Focus session finished. Time for a break.");
      }
    }, 1000);
    return () => clearInterval(i);
  }, [focus]);
  const f = p?.files.find((x) => x.id === fid);
  const editor = p?.role !== "viewer";
  function show(n: string) {
    note("");
    url("");
    search("");
    open(n);
    if (n === "Snippet library")
      api("/snippets")
        .then(snippets)
        .catch((e) => note(err(e)));
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("Command palette");
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  if (!p)
    return (
      <main className="wrap">
        <Link to="/dashboard">← Dashboard</Link>
        <p>{msg || "Opening workspace…"}</p>
      </main>
    );
  const tools = [
    ["Run code", Play],
    ["Web preview", Monitor],
    ["Checkpoints", History],
    ["CodeMate AI", Sparkles],
    ["Task board", LayoutList],
    ["Snippet library", BookMarked],
    ["File manager", Folder],
    ["Whiteboard", LayoutList],
    ["Practice arena", Code2],
    ["Focus timer", Timer],
    ["Export ZIP", Download],
  ] as const;
  async function execTool(n: string) {
    if (!p) return;
    if (n === "Export ZIP") {
      try {
        const entries: Record<string, Uint8Array> = {};
        for (const a of p.files) {
          if (a.kind === "folder") entries[a.path + "/"] = new Uint8Array();
          else
            entries[a.path] = strToU8(
              (await api("/projects/" + pid + "/files/" + a.id + "/text")).text,
            );
        }
        download(
          "project.zip",
          new Uint8Array(zipSync(entries)).buffer,
          "application/zip",
        );
        open("");
      } catch (e) {
        note(err(e));
      }
    } else show(n);
  }
  return (
    <div className="studio">
      <header className="studioTop">
        <Link to="/dashboard" title="Dashboard">
          <img src="/mark.svg" alt="Dashboard" />
        </Link>
        <span className="studioSep">/</span>
        <b>{p.name}</b>
        <select
          aria-label="Current room"
          value={room}
          onChange={(e) => {
            roomSet(e.target.value);
            qs({ room: e.target.value });
          }}
        >
          {p.rooms.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <div className="spacer" />
        <button
          className="icon"
          title="Command palette"
          onClick={() => show("Command palette")}
        >
          <Command size={17} />
        </button>
        <button
          className="btn ghost small"
          onClick={() => show("Run code")}
          disabled={!f}
        >
          <Play size={14} /> Run
        </button>
        {p.role === "owner" && (
          <button
            className="btn primary small"
            onClick={() => show("Invite collaborator")}
          >
            <Share2 size={14} /> Invite
          </button>
        )}
      </header>
      <div
        className={
          "ideGrid " + (!left ? "hideTree " : "") + (!right ? "hideChat" : "")
        }
      >
        <aside className="ideRail">
          <button title="Toggle files" onClick={() => tree(!left)}>
            <PanelLeft />
          </button>
          <button title="Toggle chat" onClick={() => side(!right)}>
            <MessageSquare />
          </button>
          {tools.slice(1).map(([t, I]) => (
            <button title={t} key={t} onClick={() => execTool(t)}>
              <I />
            </button>
          ))}
          <button
            title="Toggle focus layout"
            onClick={() => {
              tree(!left);
              side(!left);
            }}
          >
            <Maximize2 />
          </button>
          <Link title="Dashboard" to="/dashboard">
            <ArrowLeft size={18} />
          </Link>
        </aside>
        {left && (
          <aside className="filetree">
            <div className="panelTitle">
              EXPLORER{" "}
              <div>
                {editor && (
                  <>
                    <button title="New file" onClick={() => show("New file")}>
                      <FilePlus2 size={15} />
                    </button>
                    <button
                      title="New folder"
                      onClick={() => show("New folder")}
                    >
                      <FolderPlus size={15} />
                    </button>
                  </>
                )}
              </div>
            </div>
            <h4>
              <ChevronRight size={13} />
              {p.name}
            </h4>
            {p.files.map((a) => (
              <button
                key={a.id}
                className={"fileRow " + (a.id === fid ? "sel" : "")}
                style={{
                  paddingLeft: 12 + (a.path.split("/").length - 1) * 10,
                }}
                disabled={a.kind === "folder"}
                onClick={() => choose(a.id)}
              >
                {a.kind === "folder" ? (
                  <Folder size={14} />
                ) : (
                  <Code2 size={14} />
                )}{" "}
                {a.path.split("/").pop()}
              </button>
            ))}
            {p.role === "owner" && (
              <button className="roomNew" onClick={() => show("New room")}>
                <Plus size={14} /> New room
              </button>
            )}
          </aside>
        )}
        <main className="editorMain">
          <div className="editorTabs">
            {tabs
              .map((t) => p.files.find((x) => x.id === t))
              .filter((a): a is FileEntry => !!a)
              .map((a) => (
                <div className={a.id === fid ? "active" : ""} key={a.id}>
                  <button onClick={() => choose(a.id)}>
                    <File size={13} />
                    {a.path.split("/").pop()}
                  </button>
                  {tabs.length > 1 && (
                    <button
                      title={"Close " + a.path}
                      onClick={() => {
                        const other = tabs.filter((t) => t !== a.id);
                        tab(other);
                        if (a.id === fid) choose(other.at(-1)!);
                      }}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              ))}
          </div>
          <div className="pathline">
            {p.name} <ChevronRight size={12} />
            {f?.path || "No open file"}
          </div>
          {f && room ? (
            <Suspense fallback={<p>Loading editor…</p>}>
              <Editor
                socket={s}
                file={f}
                room={room}
                user={user}
                role={p.role}
                status={save}
              />
            </Suspense>
          ) : (
            <div className="empty">
              <h3>This project is empty.</h3>
              {editor && (
                <button onClick={() => show("New file")}>
                  Create first file
                </button>
              )}
            </div>
          )}
          <div className="studioTools">
            {tools.slice(0, 5).map(([t, I]) => (
              <button
                key={t}
                disabled={!f && ["Run code", "Checkpoints"].includes(t)}
                onClick={() => execTool(t)}
              >
                <I size={14} />
                {t}
              </button>
            ))}
          </div>
          {!modal && <Feedback text={msg} />}
        </main>
        {right && (
          <aside className="chatPanel">
            <div className="panelTitle">
              ROOM CHANNEL <Users size={14} />
            </div>
            <div className="members">
              {people.map((u) => (
                <span key={u.sid}>
                  <i style={{ background: u.color }} />
                  {u.name}{" "}
                  <small>{u.role === "viewer" ? "Spectator" : "Online"}</small>
                </span>
              ))}
            </div>
            <div className="chatList">
              {chat.length === 0 && (
                <div className="muted">
                  <MessageSquare size={19} />
                  <p>Start the conversation in this room.</p>
                </div>
              )}
              {chat.map((m) => (
                <article key={m.id}>
                  <b>{m.name}</b>
                  <time>
                    {new Date(Number(m.created)).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                  <p>{m.body}</p>
                </article>
              ))}
              <div ref={end} />
            </div>
            <form
              className="chatSend"
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const body = new FormData(form).get("body");
                s.timeout(6000).emit(
                  "chat",
                  { body },
                  (timeout: any, r: any) => {
                    if (timeout || r?.error)
                      note(r?.error || "Chat unavailable.");
                    else form.reset();
                  },
                );
              }}
            >
              <input
                name="body"
                aria-label="Room message"
                placeholder="Message room…"
                maxLength={3000}
                required
              />
              <button title="Send message">
                <Send size={15} />
              </button>
            </form>
          </aside>
        )}
      </div>
      <div className="ideStatus" role="status">
        <span>
          <i className="dot" />
          {status}
        </span>
        <span>
          {focus > clock
            ? "Focus " + Math.ceil((focus - clock) / 60000) + "m · "
            : ""}
          {p.role} · {f ? lang(f.path) : "Workspace"}
        </span>
      </div>
      {modal && (
        <Modal title={modal} close={() => open("")}>
          {[
            "New file",
            "New folder",
            "New room",
            "Invite collaborator",
          ].includes(modal) && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const b = Object.fromEntries(new FormData(e.currentTarget));
                wait(true);
                try {
                  if (modal === "Invite collaborator") {
                    const i = await api(
                      "/projects/" + pid + "/invites",
                      "POST",
                      { role: b.role, room },
                    );
                    url(location.origin + "/join/" + i.code);
                  } else if (modal === "New room") {
                    const r = await api("/projects/" + pid + "/rooms", "POST", {
                      name: b.name,
                    });
                    await load();
                    roomSet(r.id);
                    qs({ room: r.id });
                    open("");
                  } else {
                    const x = await api("/projects/" + pid + "/files", "POST", {
                      path: b.path,
                      kind: modal === "New file" ? "file" : "folder",
                    });
                    await load();
                    if (modal === "New file") choose(x.id);
                    open("");
                  }
                } catch (e) {
                  note(err(e));
                } finally {
                  wait(false);
                }
              }}
            >
              {modal === "Invite collaborator" ? (
                <>
                  <p>
                    Invite a member to this private project. The link opens the
                    selected room and expires in 24 hours.
                  </p>
                  <label>
                    Project access
                    <select name="role">
                      <option value="editor">Editor — edit and chat</option>
                      <option value="viewer">Spectator — read and chat</option>
                    </select>
                  </label>
                </>
              ) : (
                <label>
                  {modal === "New room" ? "Room name" : "Relative path"}
                  <input
                    name={modal === "New room" ? "name" : "path"}
                    placeholder={
                      modal === "New room" ? "Pair session" : "src/example"
                    }
                    required
                    autoFocus
                  />
                </label>
              )}
              <button className="btn primary" disabled={busy}>
                {busy
                  ? "Working…"
                  : modal === "Invite collaborator"
                    ? "Generate invitation"
                    : "Create"}
              </button>
              {invite && (
                <label>
                  Shareable invitation
                  <input
                    aria-label="Shareable invitation"
                    readOnly
                    value={invite}
                    onFocus={(e) => e.target.select()}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(invite)
                        .then(() => note("Link copied."))
                        .catch(() => note("Select the link to copy it."))
                    }
                  >
                    Copy link
                  </button>
                </label>
              )}
            </form>
          )}
          {modal === "Command palette" && (
            <>
              <input
                autoFocus
                aria-label="Search commands"
                placeholder="Search files and commands…"
                value={prompt}
                onChange={(e) => search(e.target.value)}
              />
              <div className="commandList">
                {[
                  ...p.files
                    .filter((x) => x.kind === "file")
                    .map((x) => ({
                      name: x.path,
                      fn: () => {
                        choose(x.id);
                        open("");
                      },
                    })),
                  ...tools.map(([name]) => ({
                    name,
                    fn: () => execTool(name),
                  })),
                  ...(editor
                    ? [{ name: "New file", fn: () => show("New file") }]
                    : []),
                ]
                  .filter((x) =>
                    x.name.toLowerCase().includes(prompt.toLowerCase()),
                  )
                  .map((x) => (
                    <button key={x.name} onClick={x.fn}>
                      {x.name}
                      <ArrowUpRight size={14} />
                    </button>
                  ))}
              </div>
            </>
          )}
          {modal === "Run code" &&
            (f ? <Runner p={p} f={f} /> : <p>Open a file to run it.</p>)}
          {modal === "Checkpoints" &&
            (f ? (
              <Versions p={p} f={f} />
            ) : (
              <p>Open a file to view history.</p>
            ))}
          {modal === "CodeMate AI" && <Assistant p={p} />}{" "}
          {modal === "Web preview" && <Preview p={p} />}{" "}
          {modal === "Task board" && <TaskBoard p={p} refresh={load} />}
          {modal === "Whiteboard" && <Board p={p} user={user} socket={s} />}
          {modal === "File manager" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const b = Object.fromEntries(new FormData(e.currentTarget));
                try {
                  await api("/projects/" + p.id + "/organize", "POST", b);
                  await load();
                  open("");
                } catch (error) {
                  note(err(error));
                }
              }}
            >
              <label>
                Source
                <select name="fid" defaultValue={fid}>
                  {p.files.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.path}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Operation
                <select name="action">
                  <option value="move">Rename or move</option>
                  <option value="copy">Duplicate</option>
                </select>
              </label>
              <label>
                Destination path
                <input name="path" required />
              </label>
              <button disabled={!editor || !p.files.length}>Apply</button>
            </form>
          )}
          {modal === "Practice arena" && <Practice p={p} file={f} />}{" "}
          {modal === "Focus timer" && (
            <>
              <p>
                A personal 25-minute coding session. The timer stays visible in
                this workspace until you leave.
              </p>
              <h2>
                {focus
                  ? new Date(Math.max(0, focus - clock))
                      .toISOString()
                      .slice(14, 19)
                  : "25:00"}
              </h2>
              <button
                onClick={() => {
                  tick(Date.now());
                  until(focus ? 0 : Date.now() + 1500000);
                }}
              >
                {focus ? "Stop timer" : "Start focus session"}
              </button>
            </>
          )}
          {modal === "Snippet library" && (
            <>
              <p>
                Save a private copy of the active file in your personal
                collection.
              </p>
              {f && (
                <form
                  className="inline"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const title = new FormData(e.currentTarget).get("title");
                      const text = (
                        await api(
                          "/projects/" + pid + "/files/" + fid + "/text",
                        )
                      ).text;
                      await api("/snippets", "POST", {
                        title,
                        language: lang(f.path),
                        body: text,
                      });
                      snippets(await api("/snippets"));
                    } catch (e) {
                      note(err(e));
                    }
                  }}
                >
                  <input
                    name="title"
                    required
                    placeholder="Snippet title"
                    aria-label="Snippet title"
                  />
                  <button>Save file</button>
                </form>
              )}
              {snips.map((n) => (
                <details key={n.id}>
                  <summary>
                    {n.title} · {n.language}
                  </summary>
                  <pre>{n.body}</pre>
                  <button
                    onClick={async () => {
                      try {
                        await api("/snippets/" + n.id, "DELETE");
                        snippets(await api("/snippets"));
                      } catch (e) {
                        note(err(e));
                      }
                    }}
                  >
                    Remove from collection
                  </button>
                </details>
              ))}
            </>
          )}
          <Feedback text={msg} />
        </Modal>
      )}
    </div>
  );
}
