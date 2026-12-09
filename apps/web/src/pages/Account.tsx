import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Brand, Feedback } from "../components/UI";
import { api, err } from "../api";
export default function Account() {
  const { kind } = useParams();
  const token = location.hash.slice(1),
    [msg, note] = useState(""),
    [busy, wait] = useState(false),
    [done, finish] = useState(false);
  const reset = kind === "reset",
    title = reset
      ? token
        ? "Choose a new password"
        : "Reset your password"
      : "Verify your email";
  return (
    <div className="authPage">
      <Brand />
      <section className="authCard">
        <h1>{title}</h1>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const b = Object.fromEntries(new FormData(e.currentTarget));
            wait(true);
            try {
              const r = await api(
                "/auth/" +
                  (token ? "confirm/" : "mail/") +
                  (reset ? "reset" : "verify"),
                "POST",
                { ...b, token },
              );
              note(
                r.message ||
                  (reset
                    ? "Password updated. Sign in with your new password."
                    : "Email verified. You can sign in."),
              );
              finish(true);
            } catch (e) {
              note(err(e));
            } finally {
              wait(false);
            }
          }}
        >
          {token ? (
            reset && (
              <label>
                New password
                <input
                  name="password"
                  type="password"
                  required
                  minLength={10}
                  maxLength={128}
                />
              </label>
            )
          ) : (
            <label>
              Email
              <input name="email" type="email" required />
            </label>
          )}
          <button className="btn primary" disabled={busy || done}>
            {busy ? "Working…" : token ? "Confirm" : "Send one-time link"}
          </button>
        </form>
        <Feedback text={msg} />
        <p>
          <Link to="/login">Back to sign in</Link>
        </p>
      </section>
    </div>
  );
}
