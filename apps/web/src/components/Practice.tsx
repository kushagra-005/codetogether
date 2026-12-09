import { useEffect, useState } from "react";
import { api, err, type Project, type FileEntry } from "../api";
import { Feedback } from "./UI";
type Problem = {
  id: string;
  name: string;
  tag: string;
  difficulty: string;
  description: string;
  example: [string, string];
};
type Result = {
  challenge: string;
  language: string;
  verdict: string;
  passed: number;
  total: number;
  created: number;
};
export default function Practice({
  p,
  file,
}: {
  p: Project;
  file?: FileEntry;
}) {
  const [problems, set] = useState<Problem[]>([]),
    [index, select] = useState(0),
    [history, rows] = useState<Result[]>([]),
    [msg, note] = useState(""),
    [busy, wait] = useState(false);
  async function load() {
    const d = await api("/challenges");
    set(d.problems);
    rows(d.history);
  }
  useEffect(() => {
    load().catch((e) => note(err(e)));
  }, []);
  const task = problems[index];
  return (
    <>
      {task && (
        <>
          <label>
            Challenge
            <select
              value={index}
              onChange={(e) => select(Number(e.target.value))}
            >
              {problems.map((v, i) => (
                <option value={i} key={v.id}>
                  {v.name} · {v.difficulty}
                </option>
              ))}
            </select>
          </label>
          <h3>{task.name}</h3>
          <p>{task.description}</p>
          <small>Example input</small>
          <pre>{task.example[0]}</pre>
          <small>Expected output</small>
          <pre>{task.example[1]}</pre>
          <button
            className="btn primary"
            disabled={busy || !file || p.role === "viewer"}
            onClick={async () => {
              wait(true);
              note("");
              try {
                const r = await api(
                  "/projects/" + p.id + "/challenges/" + task.id + "/submit",
                  "POST",
                  { fid: file!.id },
                );
                note(
                  r.verdict +
                    " · " +
                    r.passed +
                    "/" +
                    r.total +
                    " cases passed.",
                );
                await load();
              } catch (e) {
                note(err(e));
              } finally {
                wait(false);
              }
            }}
          >
            {busy
              ? "Evaluating…"
              : file
                ? "Submit " + file.path
                : "Open a solution file"}
          </button>
          <p className="muted">
            The isolated execution provider evaluates the saved file against
            public and hidden cases.
          </p>
          {history
            .filter((r) => r.challenge === task.id)
            .map((r, i) => (
              <p key={i}>
                {r.verdict} · {r.passed}/{r.total} ·{" "}
                {new Date(Number(r.created)).toLocaleString()}
              </p>
            ))}
        </>
      )}
      <Feedback text={msg} />
    </>
  );
}
