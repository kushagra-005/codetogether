import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { Brand, Feedback } from "../components/UI";
import { api, err, type User } from "../api";
export default function Auth({
  signup,
  onUser,
}: {
  signup: boolean;
  onUser: (u: User) => void;
}) {
  const [msg, set] = useState(""),
    [busy, wait] = useState(false),
    [query] = useSearchParams(),
    nav = useNavigate();
  const [options, opt] = useState({ google: false, github: false });
  useEffect(() => {
    api("/auth/options")
      .then(opt)
      .catch(() => {});
  }, []);
  const next = query.get("next") || "/dashboard";
  const dest = /^\/(join\/[\w-]+|dashboard|studio\/[a-f0-9-]+)$/.test(next)
    ? next
    : "/dashboard";
  return (
    <div className="authPage">
      <Brand />
      <div className="authCard">
        <span className="eyebrow">
          <LockKeyhole size={13} /> PRIVATE WORKSPACE
        </span>
        <h1>{signup ? "Create your account." : "Welcome back."}</h1>
        <p>
          {signup
            ? "Start a room and invite your first collaborator."
            : "Sign in to pick up where you left off."}
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            wait(true);
            set("");
            const b = Object.fromEntries(new FormData(e.currentTarget));
            try {
              if (signup) await api("/auth/register", "POST", b);
              const u = await api<User>("/auth/login", "POST", b);
              onUser(u);
              nav(dest, { replace: true });
            } catch (e) {
              set(err(e));
            } finally {
              wait(false);
            }
          }}
        >
          {signup && (
            <label>
              Display name
              <input
                name="name"
                autoComplete="nickname"
                minLength={2}
                maxLength={45}
                required
              />
            </label>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              minLength={10}
              maxLength={128}
              autoComplete={signup ? "new-password" : "current-password"}
              required
            />
            {signup && <small>Use at least 10 characters.</small>}
          </label>
          <Feedback text={msg} />
          <button className="btn primary" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}{" "}
            <ArrowRight size={15} />
          </button>
        </form>
        <div className="accountLinks">
          {!signup && (
            <>
              <Link to="/account/reset">Forgot password?</Link>
              <Link to="/account/verify">Verify email</Link>
            </>
          )}
          {(["github", "google"] as const).map(
            (p) =>
              options[p] && (
                <a
                  key={p}
                  className="btn ghost"
                  href={"/api/v1/auth/oauth/" + p}
                >
                  Continue with {p === "github" ? "GitHub" : "Google"}
                </a>
              ),
          )}
        </div>
        <p>
          {signup ? "Already have an account?" : "New to CodeTogether?"}{" "}
          <Link
            to={
              (signup ? "/login" : "/signup") +
              "?next=" +
              encodeURIComponent(dest)
            }
          >
            {signup ? "Sign in" : "Create account"}
          </Link>
        </p>
      </div>
    </div>
  );
}
