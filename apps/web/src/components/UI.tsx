import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { X, ArrowUpRight } from "lucide-react";
export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="CodeTogether home">
      <img src="/mark.svg" alt="" />
      Code<span>Together</span>
    </Link>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="modalTop">
        <h2>{title}</h2>
        <button className="icon" aria-label="Close dialog" onClick={close}>
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Feedback({ text }: { text: string }) {
  return text ? (
    <div className="feedback" role="status">
      {text}
    </div>
  ) : null;
}
export function Footer() {
  return (
    <footer className="wrap">
      <Brand />
      <span>Code alone. Build together. Create anything.</span>
      <Link to="/guide">
        Field guide <ArrowUpRight size={13} />
      </Link>
    </footer>
  );
}
