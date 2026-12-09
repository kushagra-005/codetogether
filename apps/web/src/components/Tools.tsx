import { useEffect, useState } from "react";
import { diffLines } from "diff";
import { api, err, type Project, type FileEntry } from "../api";
import { Feedback } from "./UI";
import { lang, runtimeIds } from "../../../../packages/shared/templates";
import { Clipboard, Download, Play, RefreshCw } from "lucide-react";
export function download(name: string, body: BlobPart, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
export function History({ p, f }: { p: Project; f: FileEntry }) {
  const base = "/projects/" + p.id + "/files/" + f.id;
  const [versions, set] = useState<any[]>([]),
    [current, cur] = useState(""),
    [sel, select] = useState(""),
    [msg, note] = useState("");
  async function load() {
    const [vs, d] = await Promise.all([
      api(base + "/versions"),
      api(base + "/text"),
    ]);
    set(vs);
    cur(d.text);
    select((x) => (vs.some((v: any) => v.id === x) ? x : vs[0]?.id || ""));
  }
  useEffect(() => {
    load().catch((e) => note(err(e)));
  }, [base]);
  const v = versions.find((x) => x.id === sel);
  return (
    <>
      <p className="muted">
        Checkpoints for {f.path}. Restoring one saves a copy of the current file
        first.
      </p>
      {p.role !== "viewer" && (
        <form
          className="inline"
          onSubmit={async (e) => {
            e.preventDefault();
            const el = e.currentTarget;
            try {
              await api(base + "/versions", "POST", {
                name: new FormData(el).get("name"),
              });
              el.reset();
              await load();
              note("Checkpoint saved.");
            } catch (e) {
              note(err(e));
            }
          }}
        >
          <input
            aria-label="Checkpoint name"
            name="name"
            required
            maxLength={80}
            placeholder="Checkpoint name"
          />
          <button className="btn ghost">Save</button>
        </form>
      )}
      {v ? (
        <>
          <label>
            Compare with current file
            <select value={sel} onChange={(e) => select(e.target.value)}>
              {versions.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name} · {x.author} ·{" "}
                  {new Date(Number(x.created)).toLocaleTimeString()}
                </option>
              ))}
            </select>
          </label>
          <pre className="diff">
            {diffLines(v.body, current).map((h, i) => (
              <span
                className={h.added ? "add" : h.removed ? "del" : ""}
                key={i}
              >
                {h.value.split(/(?<=\n)/).map((l, j) => (
                  <span key={j}>
                    {h.added ? "+ " : h.removed ? "− " : "  "}
                    {l}
                  </span>
                ))}
              </span>
            ))}
          </pre>
          {p.role !== "viewer" && (
            <button
              className="btn ghost"
              onClick={async () => {
                try {
                  await api(base + "/restore/" + sel, "POST", {});
                  await load();
                  note("Restored. A recovery checkpoint is available.");
                } catch (e) {
                  note(err(e));
                }
              }}
            >
              Restore selected checkpoint
            </button>
          )}
        </>
      ) : (
        <p>No checkpoints yet.</p>
      )}
      <Feedback text={msg} />
    </>
  );
}
export function Runner({ p, f }: { p: Project; f: FileEntry }) {
  const [input, change] = useState(""),
    [res, set] = useState<any>(),
    [busy, wait] = useState(false),
    [msg, note] = useState(""),
    [rows, hist] = useState<any[]>([]);
  const endpoint = "/projects/" + p.id;
  const refresh = () =>
    api(endpoint + "/runs")
      .then(hist)
      .catch((e) => note(err(e)));
  useEffect(() => {
    refresh();
  }, [endpoint]);
  return (
    <>
      <p className="muted">
        {f.path} · {lang(f.path)} · Isolated Judge0 service
      </p>
      <label>
        Standard input
        <textarea
          rows={3}
          value={input}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <button
        disabled={busy || !runtimeIds[lang(f.path)] || p.role === "viewer"}
        className="btn primary"
        onClick={async () => {
          wait(true);
          set(null);
          note("");
          try {
            set(await api(endpoint + "/run", "POST", { fid: f.id, input }));
            await refresh();
          } catch (e) {
            note(err(e));
          } finally {
            wait(false);
          }
        }}
      >
        <Play size={14} />
        {busy
          ? "Waiting for provider…"
          : runtimeIds[lang(f.path)]
            ? "Execute file"
            : "Editing only"}
      </button>
      <Feedback text={msg} />
      {res && (
        <>
          <h3>{res.status}</h3>
          <pre>
            {res.stdout || res.stderr || res.compile ? "" : "(no output)"}
            {[res.stdout, res.stderr, res.compile].filter(Boolean).join("\n")}
          </pre>
          <small>
            Time {res.time ?? "—"} s · Memory {res.memory ?? "—"} KB
          </small>
          <div className="actions">
            <button onClick={() => set(null)}>Clear</button>
            <button
              onClick={() =>
                download(
                  "output.txt",
                  [res.stdout, res.stderr, res.compile].join("\n"),
                )
              }
            >
              <Download size={14} /> Output
            </button>
          </div>
        </>
      )}
      {!!rows.length && (
        <details>
          <summary>Previous runs ({rows.length})</summary>
          {rows.map((r, i) => (
            <button key={i} onClick={() => set(r)}>
              {r.status} · {new Date(Number(r.created)).toLocaleString()}
            </button>
          ))}
        </details>
      )}
    </>
  );
}
export function Assistant({ p }: { p: Project }) {
  const [selected, choose] = useState<string[]>([]),
    [q, ask] = useState(""),
    [ans, set] = useState(""),
    [busy, wait] = useState(false),
    [msg, note] = useState("");
  return (
    <>
      <p className="muted">
        CodeMate sends your question and the files you select to the configured
        AI provider. Review suggestions before using them.
      </p>
      <div className="chips">
        {[
          "Explain this line by line",
          "Give me one mentor hint",
          "Suggest edge cases",
        ].map((t) => (
          <button key={t} onClick={() => ask(t)}>
            {t}
          </button>
        ))}
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          wait(true);
          note("");
          try {
            set(
              (
                await api("/projects/" + p.id + "/assist", "POST", {
                  question: q,
                  files: selected,
                })
              ).suggestion,
            );
          } catch (e) {
            note(err(e));
          } finally {
            wait(false);
          }
        }}
      >
        <label>
          Question
          <textarea
            value={q}
            onChange={(e) => ask(e.target.value)}
            minLength={2}
            maxLength={3000}
            required
          />
        </label>
        <details>
          <summary>Include files ({selected.length}/3)</summary>
          {p.files
            .filter((x) => x.kind === "file")
            .map((f) => (
              <label className="check" key={f.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(f.id)}
                  disabled={!selected.includes(f.id) && selected.length >= 3}
                  onChange={(e) =>
                    choose(
                      e.target.checked
                        ? [...selected, f.id]
                        : selected.filter((x) => x !== f.id),
                    )
                  }
                />
                {f.path}
              </label>
            ))}
        </details>
        <button className="btn primary" disabled={busy}>
          {busy ? "Asking CodeMate…" : "Send question"}
        </button>
      </form>
      <Feedback text={msg} />
      {ans && (
        <>
          <h3>Suggestion</h3>
          <pre>{ans}</pre>
          <button
            onClick={() =>
              navigator.clipboard
                .writeText(ans)
                .then(() => note("Copied."))
                .catch(() =>
                  note("Copy unavailable. Select the suggestion to copy."),
                )
            }
          >
            <Clipboard size={15} /> Copy
          </button>
        </>
      )}
    </>
  );
}
export function Preview({ p }: { p: Project }) {
  const [html, set] = useState(""),
    [size, width] = useState("100%"),
    [msg, note] = useState(""),
    [revision, rev] = useState(0);
  useEffect(() => {
    let active = true;
    (async () => {
      const root = p.files.find((f) => f.path === "index.html");
      if (!root)
        throw Error(
          "Add an index.html at the project root to preview a web page.",
        );
      const text = async (path: string) => {
        const f = p.files.find((x) => x.path === path);
        return f
          ? (await api("/projects/" + p.id + "/files/" + f.id + "/text")).text
          : "";
      };
      const [h, c, j] = await Promise.all(
        ["index.html", "style.css", "main.js"].map(text),
      );
      if (active)
        set(
          h +
            "<style>" +
            c.replace(/<\/style/gi, "<\\/style") +
            "</style><script>" +
            j.replace(/<\/script/gi, "<\\/script") +
            "</script>",
        );
    })().catch((e) => active && note(err(e)));
    return () => {
      active = false;
    };
  }, [p.id, p.files, revision]);
  return (
    <>
      <p>
        Preview uses root index.html, style.css and main.js. External resources
        are disabled.
      </p>
      <div className="inline">
        <select
          aria-label="Viewport"
          value={size}
          onChange={(e) => width(e.target.value)}
        >
          <option value="100%">Desktop</option>
          <option value="768px">Tablet</option>
          <option value="375px">Mobile</option>
        </select>
        <button onClick={() => rev(revision + 1)}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>
      <Feedback text={msg} />
      {html && (
        <iframe
          key={revision + html}
          title="Isolated web preview"
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          src="/api/v1/preview-frame"
          style={{ width: size }}
          onLoad={(e) =>
            e.currentTarget.contentWindow?.postMessage({ html }, "*")
          }
        />
      )}
    </>
  );
}
export function TaskBoard({ p, refresh }: { p: Project; refresh: () => void }) {
  const [msg, note] = useState("");
  return (
    <>
      {p.role !== "viewer" && (
        <form
          className="inline"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            try {
              await api("/projects/" + p.id + "/tasks", "POST", {
                title: new FormData(f).get("title"),
              });
              f.reset();
              refresh();
            } catch (e) {
              note(err(e));
            }
          }}
        >
          <input
            name="title"
            required
            maxLength={80}
            placeholder="Add a task"
            aria-label="Task title"
          />
          <button>Add</button>
        </form>
      )}
      <div className="board">
        {["To do", "In progress", "Review", "Done"].map((status) => (
          <section key={status}>
            <h4>{status}</h4>
            {p.tasks
              .filter((t) => t.status === status)
              .map((t) => (
                <div key={t.id}>
                  {t.title}
                  <select
                    aria-label={"Status of " + t.title}
                    disabled={p.role === "viewer"}
                    value={t.status}
                    onChange={async (e) => {
                      try {
                        await api(
                          "/projects/" + p.id + "/tasks/" + t.id,
                          "PATCH",
                          { status: e.target.value },
                        );
                        refresh();
                      } catch (e) {
                        note(err(e));
                      }
                    }}
                  >
                    {["To do", "In progress", "Review", "Done"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              ))}
          </section>
        ))}
      </div>
      <Feedback text={msg} />
    </>
  );
}
