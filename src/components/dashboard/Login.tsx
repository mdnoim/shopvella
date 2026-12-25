"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Mark } from "@/components/ui/Icons";
import { sessionStore } from "@/lib/stores";
import { input, primaryButton, quietButton } from "./ui";

const DEMO = { email: "demo@shopvella.app", password: "demo123" };

export function Login() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (email.trim().toLowerCase() === DEMO.email && password === DEMO.password) sessionStore.set(true);
    else setError(true);
  }

  return (
    <main id="main" className="relative grid min-h-dvh grid-cols-1 content-center gap-10 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-[max(2rem,calc(50vw-600px))]">
      <Link href="/" className="absolute left-5 top-5 flex items-center gap-2.5 text-xl font-bold tracking-tight sm:left-8"><Mark className="size-7 text-white" />Shopvella</Link>
      <h1 className="text-[clamp(3rem,8vw,6.5rem)] font-bold leading-[.98] tracking-[-.055em]">See the<br />team&apos;s <span className="accent text-pop-text">side</span></h1>
      <form onSubmit={submit} noValidate className="workspace w-full max-w-[460px] rounded-3xl bg-surface! p-6 shadow-[0_40px_90px_-40px_rgba(0,0,0,.6)] sm:p-9 lg:justify-self-end">
        <h2 className="text-2xl font-bold tracking-tight">Log in to the dashboard</h2>
        <p className="mt-2 text-muted">Use <strong className="text-fg">{DEMO.email}</strong> and <strong className="text-fg">{DEMO.password}</strong>. This is a demo login, not real security.</p>
        <label htmlFor={`${id}-email`} className="mb-1.5 mt-6 block font-semibold">Email</label>
        <input id={`${id}-email`} type="email" autoComplete="off" value={email} onChange={(e) => { setEmail(e.target.value); setError(false); }} aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined} className={input} />
        <label htmlFor={`${id}-password`} className="mb-1.5 mt-4 block font-semibold">Password</label>
        <input id={`${id}-password`} type="password" autoComplete="off" value={password} onChange={(e) => { setPassword(e.target.value); setError(false); }} aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined} className={input} />
        {error && <p id={`${id}-error`} role="alert" className="mt-3 text-[15px] text-[var(--danger)]">That doesn&apos;t match the demo login. Check both fields and try again.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" className={`${primaryButton} flex-1`}>Log in</button>
          <button type="button" className={`${quietButton} flex-1`} onClick={() => { setEmail(DEMO.email); setPassword(DEMO.password); setError(false); }}>Fill in demo login</button>
        </div>
      </form>
    </main>
  );
}
