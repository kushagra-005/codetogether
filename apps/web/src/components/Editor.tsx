import { useEffect, useRef } from "react";
import type { Socket } from "socket.io-client";
import * as Y from "yjs";
import { MonacoBinding } from "y-monaco";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api";
import "monaco-editor/esm/vs/editor/editor.all";
import "monaco-editor/esm/vs/basic-languages/monaco.contribution";
import Worker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import { lang } from "../../../../packages/shared/templates";
import { b64, un64, type FileEntry, type User } from "../api";
self.MonacoEnvironment = { getWorker: () => new Worker() };
export function request<T = any>(
  s: Socket,
  name: string,
  data: unknown,
): Promise<T> {
  return new Promise((resolve, reject) =>
    s
      .timeout(7000)
      .emit(
        name,
        data,
        (timeout: Error | null, r: { error?: string; data: T }) =>
          timeout || r?.error
            ? reject(Error(r?.error || "Connection interrupted."))
            : resolve(r.data),
      ),
  );
}
export default function Editor({
  socket,
  file,
  user,
  room,
  role,
  status,
}: {
  socket: Socket;
  file: FileEntry;
  user: User;
  room: string;
  role: string;
  status: (s: string) => void;
}) {
  const div = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fid = file.id,
      k = "ct.pending." + user.id + "." + fid,
      doc = new Y.Doc(),
      txt = doc.getText("code");
    let closed = false,
      ready = false,
      sending = false,
      retry: ReturnType<typeof setTimeout> | undefined,
      cursorTimer: ReturnType<typeof setTimeout> | undefined,
      sequence = 0;
    let queue: { id: string; patch: string }[] = JSON.parse(
      localStorage.getItem(k) || "[]",
    );
    const model = monaco.editor.createModel("", lang(file.path));
    const ed = monaco.editor.create(div.current!, {
      model,
      automaticLayout: true,
      theme: user.prefs.theme === "light" ? "vs" : "vs-dark",
      fontFamily: '"SFMono-Regular", Consolas, monospace',
      fontSize: user.prefs.font || 14,
      readOnly: true,
      ariaLabel: "Project code editor",
      minimap: { enabled: false },
      wordWrap: user.prefs.wrap ? "on" : "off",
      padding: { top: 16 },
      scrollBeyondLastLine: false,
      fixedOverflowWidgets: true,
    });
    const binding = new MonacoBinding(txt, model, new Set([ed]));
    const peers = new Map<
      string,
      {
        d: monaco.editor.IEditorDecorationsCollection;
        w: monaco.editor.IContentWidget;
      }
    >();
    function clear(sid: string) {
      const p = peers.get(sid);
      if (p) {
        p.d.clear();
        ed.removeContentWidget(p.w);
        peers.delete(sid);
      }
    }
    function cursor(v: any) {
      if (v.fid !== fid || !ready) return;
      clear(v.sid);
      try {
        const toPos = (s: string) => {
          const pos = Y.createAbsolutePositionFromRelativePosition(
            Y.decodeRelativePosition(un64(s)),
            doc,
          );
          return pos && pos.type === txt
            ? model.getPositionAt(pos.index)
            : null;
        };
        const a = toPos(v.anchor),
          h = toPos(v.head);
        if (!a || !h) return;
        const node = document.createElement("span");
        node.className = "cursorName";
        node.style.background = v.color;
        node.textContent = v.name;
        const w = {
          getId: () => v.sid,
          getDomNode: () => node,
          getPosition: () => ({
            position: h,
            preference: [
              monaco.editor.ContentWidgetPositionPreference.ABOVE,
              monaco.editor.ContentWidgetPositionPreference.BELOW,
            ],
          }),
        };
        ed.addContentWidget(w);
        const d = ed.createDecorationsCollection([
          {
            range: monaco.Range.fromPositions(a, h),
            options: {
              className: "peerSelection",
              afterContentClassName: "peerCaret",
            },
          },
        ]);
        peers.set(v.sid, { d, w });
      } catch {
        /* Ignore stale positions from an earlier document. */
      }
    }
    async function flush() {
      if (sending || !ready || closed || !socket.connected || !queue.length)
        return;
      sending = true;
      try {
        while (queue.length && ready && !closed) {
          const op = queue[0];
          await request(socket, "edit", { fid, ...op });
          if (closed) return;
          queue = queue.filter((p) => p.id !== op.id);
          if (queue.length) localStorage.setItem(k, JSON.stringify(queue));
          else localStorage.removeItem(k);
        }
        if (!closed)
          status(queue.length ? "Draft saved locally" : "All changes saved");
      } catch (e) {
        if (!closed) {
          status((e as Error).message + " · local draft retained");
          retry = setTimeout(flush, 3500);
        }
      } finally {
        sending = false;
      }
    }
    async function sync() {
      const seq = ++sequence;
      ready = false;
      status("Synchronizing…");
      try {
        await request(socket, "enter", { room });
        const d = await request(socket, "open", { fid });
        if (closed || seq !== sequence) return;
        Y.applyUpdate(doc, un64(d.patch), "remote");
        for (const p of queue) Y.applyUpdate(doc, un64(p.patch), "remote");
        ready = true;
        ed.updateOptions({ readOnly: role === "viewer" });
        status(
          queue.length
            ? "Syncing local draft…"
            : role === "viewer"
              ? "Read-only spectator"
              : "All changes saved",
        );
        void flush();
      } catch (e) {
        if (!closed) {
          status((e as Error).message);
          retry = setTimeout(() => {
            if (socket.connected) void sync();
          }, 2200);
        }
      }
    }
    function update(b: Uint8Array, origin: unknown) {
      if (origin === "remote" || closed) return;
      queue.push({ id: crypto.randomUUID(), patch: b64(b) });
      try {
        localStorage.setItem(k, JSON.stringify(queue));
        status(socket.connected ? "Saving…" : "Offline · draft saved locally");
      } catch {
        status("Browser storage full. Keep this tab open until saved.");
      }
      void flush();
    }
    function patch(e: { fid: string; patch: string }) {
      if (e.fid === fid) Y.applyUpdate(doc, un64(e.patch), "remote");
    }
    function offline() {
      ready = false;
      sequence++;
      status("Offline · changes stay in this browser");
    }
    const selection = ed.onDidChangeCursorSelection(() => {
      clearTimeout(cursorTimer);
      cursorTimer = setTimeout(() => {
        if (!ready || !socket.connected) return;
        const sel = ed.getSelection();
        if (!sel) return;
        const relative = (p: monaco.IPosition) =>
          b64(
            Y.encodeRelativePosition(
              Y.createRelativePositionFromTypeIndex(txt, model.getOffsetAt(p)),
            ),
          );
        socket.emit(
          "cursor",
          {
            fid,
            anchor: relative(sel.getSelectionStart()),
            head: relative(sel.getPosition()),
          },
          () => {},
        );
      }, 90);
    });
    const presence = (rows: { sid: string; fid: string }[]) => {
      for (const sid of peers.keys())
        if (!rows.some((r) => r.sid === sid && r.fid === fid)) clear(sid);
    };
    doc.on("update", update);
    socket
      .on("connect", sync)
      .on("disconnect", offline)
      .on("patch", patch)
      .on("cursor", cursor)
      .on("cursor-left", clear)
      .on("presence", presence);
    if (socket.connected) void sync();
    return () => {
      closed = true;
      clearTimeout(retry);
      clearTimeout(cursorTimer);
      for (const sid of peers.keys()) clear(sid);
      socket
        .off("connect", sync)
        .off("disconnect", offline)
        .off("patch", patch)
        .off("cursor", cursor)
        .off("cursor-left", clear)
        .off("presence", presence);
      selection.dispose();
      binding.destroy();
      ed.dispose();
      model.dispose();
      doc.destroy();
    };
  }, [
    socket,
    file.id,
    file.path,
    room,
    role,
    user.id,
    user.prefs.font,
    user.prefs.theme,
    user.prefs.wrap,
    status,
  ]);
  return <div className="monacoHost" ref={div} />;
}
