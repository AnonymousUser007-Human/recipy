import { Link } from "react-router-dom";

export default function AppLogo() {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3 rounded-2xl py-1 pr-2 transition"
      aria-label="Recipy home"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-primary-foreground shadow-md ring-1 ring-primary/15 transition group-hover:brightness-105">
        <img src="/icon.png" alt="" className="h-5 w-5 object-cover" aria-hidden />
      </span>
      <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink">
        Recipy
      </span>
    </Link>
  );
}
