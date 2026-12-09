import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { api, err, type Project, type User } from "../api";
import { Feedback } from "./UI";
import { download } from "./Tools";
type Point = [number, number];
type Stroke = { id: string; uid: string; color: string; points: Point[] };
export default function Board({
  p,
  user,
  socket,
}: {
  p: Project;
  user: User;
  socket: Socket;
}) {
  const svg = useRef<SVGSVGElement>(null),
    [strokes, set] = useState<Stroke[]>([]),
    [color, paint] = useState("#aa96ff"),
    [draft, draw] = useState<Point[]>([]),
    [msg, note] = useState(""),
    pen = useRef<Point[] | null>(null),
    request = useRef(0);
  const route = "/projects/" + p.id + "/board";
  const refresh = useCallback(async () => {
    const seq = ++request.current;
    try {
      const rows = await api(route);
      if (request.current === seq) set(rows);
    } catch (e) {
      note(err(e));
    }
  }, [route]);
  useEffect(() => {
    void refresh();
    socket.on("board-update", refresh).on("connect", refresh);
    return () => {
      socket.off("board-update", refresh).off("connect", refresh);
    };
  }, [socket, refresh]);
  function point(e: React.PointerEvent<SVGSVGElement>): Point {
    const t = svg.current!,
      pt = t.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const v = pt.matrixTransform(t.getScreenCTM()!.inverse());
    return [
      Math.max(0, Math.min(800, Math.round(v.x))),
      Math.max(0, Math.min(450, Math.round(v.y))),
    ];
  }
  const own = strokes.filter((st) => st.uid === user.id).at(-1);
  return (
    <>
      <p>
        Sketch on the shared project board. Each finished stroke is saved and
        appears for other members.
      </p>
      <div className="chips">
        {["#aa96ff", "#73dbcb", "#f0ae92", "#b8c2d1"].map((c) => (
          <button
            key={c}
            aria-label={"Pen " + c}
            aria-pressed={c === color}
            style={{
              background: c,
              width: 24,
              height: 24,
              border: c === color ? "2px solid white" : undefined,
            }}
            onClick={() => paint(c)}
          />
        ))}
        <button
          disabled={!own || p.role === "viewer"}
          onClick={async () => {
            try {
              await api(route + "/" + own!.id, "DELETE");
              await refresh();
            } catch (e) {
              note(err(e));
            }
          }}
        >
          Undo my last stroke
        </button>
        <button
          onClick={() =>
            download(
              "whiteboard.svg",
              new XMLSerializer().serializeToString(svg.current!),
              "image/svg+xml",
            )
          }
        >
          Export SVG
        </button>
      </div>
      <svg
        viewBox="0 0 800 450"
        ref={svg}
        className="whiteboard"
        role="img"
        aria-label="Shared drawing board"
        onPointerDown={(e) => {
          if (p.role === "viewer") return;
          e.currentTarget.setPointerCapture(e.pointerId);
          pen.current = [point(e)];
          draw([...pen.current]);
        }}
        onPointerMove={(e) => {
          if (pen.current && pen.current.length < 600) {
            pen.current.push(point(e));
            draw([...pen.current]);
          }
        }}
        onPointerCancel={() => {
          pen.current = null;
          draw([]);
        }}
        onPointerUp={async (e) => {
          if (!pen.current) return;
          const points = [...pen.current.slice(0, 599), point(e)];
          pen.current = null;
          draw([]);
          try {
            await api(route, "POST", { points, color });
            await refresh();
          } catch (e) {
            note(err(e));
          }
        }}
      >
        <rect width="800" height="450" fill="#14151c" />
        {[...strokes, { id: "draft", color, points: draft }].map((s) => (
          <polyline
            key={s.id}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            stroke={s.color}
            points={s.points.map((v) => v.join(",")).join(" ")}
          />
        ))}
      </svg>
      <Feedback text={msg} />
    </>
  );
}
