import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  ChevronDown,
  Command,
  FileCode2,
  Folder,
  GitBranch,
  Layers3,
  Maximize2,
  MessageSquare,
  MousePointer2,
  Radio,
  ShieldCheck,
  Terminal,
  Users,
  Zap,
} from "lucide-react";
import { Brand, Footer } from "../components/UI";
const examples: Record<string, string> = {
  "room.ts":
    '// One workspace. Every developer in sync.\nimport { connect } from "./presence";\n\nexport function openRoom(name: string) {\n  const room = connect(name);\n  room.on("join", developer => {\n    console.log(`${developer} is here`);\n  });\n  return room;\n}',
  "presence.ts":
    '// Demo file · explore the project tree\nexport function connect(name: string) {\n  return {\n    name,\n    on: (event: string, cb: Function) => {\n      if (event === "join") cb("Ada");\n    }\n  };\n}',
  "notes.md":
    "# Session notes\n\n- Open a file in the explorer.\n- Toggle Edit to try your changes.\n- Create an account for a real shared room.",
};
function highlight(code: string) {
  return code
    .split(
      /(\/\/[^\n]*|"(?:[^"\\]|\\.)*"|`[^`]*`|\b(?:import|from|export|function|const|return|string|if|Function)\b|\b(?:connect|openRoom|console|log|on)\b)/g,
    )
    .map((v, i) => (
      <span
        key={i}
        className={
          v.startsWith("//")
            ? "comm"
            : /^["`]/.test(v)
              ? "str"
              : /^(import|from|export|function|const|return|string|if|Function)$/.test(
                    v,
                  )
                ? "kw"
                : /^(connect|openRoom|console|log|on)$/.test(v)
                  ? "fn"
                  : ""
        }
      >
        {v}
      </span>
    ));
}
function Demo() {
  const [files, setFiles] = useState(examples),
    [file, choose] = useState("room.ts"),
    [editing, edit] = useState(false),
    [chat, toggle] = useState(false),
    [wide, zoom] = useState(false);
  return (
    <section id="playground" className="wrap playground">
      <div className="sectioncap">
        <span>
          <i /> ENVIRONMENT PREVIEW
        </span>
        <small>INTERACTIVE DEMO</small>
      </div>
      <div className={"demoWindow " + (wide ? "wide" : "")}>
        <div className="windowbar">
          <div className="traffic">
            <i />
            <i />
            <i />
          </div>
          <span>
            <GitBranch size={14} /> studio / <strong>hello-together</strong>
          </span>
          <label>
            <i className="dot" /> Demo session
          </label>
          <button
            aria-label="Toggle expanded demo"
            className="icon"
            onClick={() => zoom(!wide)}
          >
            <Maximize2 size={15} />
          </button>
        </div>
        <div className="demoGrid">
          <aside className="demoRail">
            <FileCode2 />
            <GitBranch />
            <MessageSquare />
            <div />
            <Command />
          </aside>
          <aside className="demoTree">
            <label>EXPLORER</label>
            <p>
              <ChevronDown size={13} />
              <Folder size={14} /> hello-together
            </p>
            {Object.keys(files).map((n) => (
              <button
                className={n === file ? "sel" : ""}
                key={n}
                onClick={() => {
                  choose(n);
                  edit(false);
                }}
              >
                <em>{n.endsWith("ts") ? "TS" : "#"}</em>
                {n}
              </button>
            ))}
          </aside>
          <div className="demoBody">
            <div className="tabbar">
              <span>
                <em>{file.endsWith("ts") ? "TS" : "#"}</em>
                {file}
              </span>
              <button onClick={() => edit(!editing)}>
                {editing ? "Done" : "Edit file"}
              </button>
            </div>
            <div className="sampleCode">
              {editing ? (
                <textarea
                  aria-label="Demo code"
                  value={files[file]}
                  onChange={(e) =>
                    setFiles({ ...files, [file]: e.target.value })
                  }
                />
              ) : (
                <>
                  {files[file].split("\n").map((l, i) => (
                    <div key={i}>
                      <small>{i + 1}</small>
                      <code>{highlight(l) || " "}</code>
                    </div>
                  ))}
                  {file === "room.ts" && (
                    <label className="simCursor">
                      <MousePointer2 size={16} fill="currentColor" /> Ada · demo
                    </label>
                  )}
                </>
              )}
            </div>
          </div>
          <aside className="demoPeople">
            <label>ROOM CHANNEL</label>
            <div className="avatar violet">A</div>
            <b>
              Ada <small>Demo editor</small>
            </b>
            <div className="avatar mint">L</div>
            <b>
              Leo <small>Demo observer</small>
            </b>
            <button className="textBtn" onClick={() => toggle(!chat)}>
              <MessageSquare size={14} />
              {chat ? "Hide message" : "Show message"}
            </button>
            {chat && (
              <p className="muted">
                Ada · Demo
                <br />
                “Try editing room.ts!”
              </p>
            )}
          </aside>
        </div>
        <div className="demoStatus">
          <span>
            <GitBranch size={12} /> main
          </span>
          <span>
            UTF-8 <i /> {file.endsWith("ts") ? "TypeScript" : "Markdown"}
          </span>
        </div>
      </div>
    </section>
  );
}
export default function Landing({ signed }: { signed: boolean }) {
  return (
    <>
      <header className="siteNav">
        <div className="wrap">
          <Brand />
          <nav>
            <a href="#platform">Platform</a>
            <a href="#playground">Playground</a>
            <Link to="/guide">
              Field guide <ArrowUpRight size={12} />
            </Link>
          </nav>
          <div>
            {!signed && (
              <Link className="signin" to="/login">
                Sign in
              </Link>
            )}
            <Link
              className="btn small pale"
              to={signed ? "/dashboard" : "/signup"}
            >
              {signed ? "Dashboard" : "Get started"} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap heroInner">
            <div className="heroCopy">
              <span className="eyebrow">
                <i className="dot" /> COLLABORATIVE CODING STUDIO
              </span>
              <h1>
                Code alone.
                <br />
                <em>Build together.</em>
              </h1>
              <p>
                A shared coding space for people who build together. Edit in
                real time, talk through ideas, and keep every version in reach.
              </p>
              <div className="actions">
                <Link
                  className="btn primary"
                  to={signed ? "/dashboard" : "/signup"}
                >
                  Open workspace <ArrowRight size={16} />
                </Link>
                <a className="btn ghost" href="#playground">
                  <Terminal size={16} /> Try playground
                </a>
              </div>
              <div className="heroMeta">
                <span>
                  <Radio /> Live sync
                </span>
                <span>
                  <ShieldCheck /> Private rooms
                </span>
                <span>
                  <GitBranch /> Version history
                </span>
              </div>
            </div>
            <div className="figure">
              <div className="figureTop">
                <span>COLLABORATION STACK</span>
              </div>
              <img
                src="/layers.svg"
                alt="An isometric stack of connected editor, sync and storage layers"
              />
            </div>
          </div>
        </section>
        <Demo />
        <section id="platform" className="wrap features">
          <div className="sectioncap">
            <span>
              <i /> THE PLATFORM
            </span>
          </div>
          <h2>One room for the whole session.</h2>
          <div className="featureGrid">
            {[
              [
                Users,
                "01",
                "Build side by side",
                "Shared cursors, live code and room chat keep everyone on the same line.",
              ],
              [
                Layers3,
                "02",
                "Keep your checkpoints",
                "Capture a version, compare changes and restore without losing the previous state.",
              ],
              [
                Zap,
                "03",
                "Stay in your flow",
                "Run code with an isolated provider, preview a page or ask CodeMate about a file.",
              ],
            ].map(([I, n, t, d]) => {
              const Icon = I as typeof Braces;
              return (
                <article key={String(n)}>
                  <span>
                    <Icon size={23} />
                  </span>
                  <h3>{String(t)}</h3>
                  <p>{String(d)}</p>
                </article>
              );
            })}
          </div>
        </section>
        <section className="wrap faq">
          <div>
            <div className="sectioncap">
              <span>
                <i /> FIELD NOTES
              </span>
            </div>
            <h2>Before you join.</h2>
          </div>
          <div>
            {[
              [
                "Can I start without API keys?",
                "Yes. Accounts, project files, live editing, chat and checkpoints work locally. Code execution and CodeMate require separately configured providers.",
              ],
              [
                "Which languages can I edit?",
                "Use JavaScript, TypeScript, Python, Java, C, C++, Go, Rust, PHP, HTML, CSS, SQL, JSON, Markdown and Bash. Execution depends on your Judge0 installation.",
              ],
              [
                "Who can open my project?",
                "Projects start private. An owner can invite someone to join as an editor or read-only spectator. Invitations expire after 24 hours.",
              ],
            ].map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown size={16} />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
