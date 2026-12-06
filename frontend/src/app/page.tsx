"use client";

import Link from "next/link";
import { ArrowRight, Columns3, FolderKanban, ListChecks, ShieldCheck } from "lucide-react";

import { Logo, LogoMark } from "@/components/brand/Logo";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const features = [
  {
    icon: FolderKanban,
    title: "Projects",
    description: "Keep every initiative in its own workspace with progress tracking.",
  },
  {
    icon: Columns3,
    title: "Kanban & Tables",
    description: "Drag tasks across Backlog, Todo, In Progress, Review, and Done.",
  },
  {
    icon: ListChecks,
    title: "Priorities & Labels",
    description: "Filter work by priority, custom tags, and due dates.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    description: "JWT sessions, token rotation, password reset, and user isolation.",
  },
];

export default function HomePage() {
  const { isAuthenticated, isInitialized } = useAuth();
  const isSignedIn = isInitialized && isAuthenticated;

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border bg-card/60 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Logo />
          <nav className="flex items-center gap-2">
            {isSignedIn ? (
              <Link href="/dashboard" className={buttonVariants({ size: "sm" })}>
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                  Sign in
                </Link>
                <Link href="/register" className={buttonVariants({ size: "sm" })}>
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-8 sm:py-28">
          <LogoMark className="mx-auto mb-8 size-12" />
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            Project management that stays out of your way.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            Eclipse brings your projects, Kanban boards, priorities, and deadlines into one focused workspace.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={isSignedIn ? "/dashboard" : "/register"}
              className={buttonVariants({ size: "lg", className: "w-full sm:w-auto" })}
            >
              {isSignedIn ? "Go to dashboard" : "Create a free account"}
              <ArrowRight className="size-4" />
            </Link>
            {!isSignedIn && (
              <Link
                href="/login"
                className={buttonVariants({ variant: "outline", size: "lg", className: "w-full sm:w-auto" })}
              >
                Sign in
              </Link>
            )}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-24 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-md border border-border bg-card p-5"
            >
              <Icon className="mb-4 size-5 text-muted-foreground" />
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        &copy; {new Date().getFullYear()} Eclipse
      </footer>
    </div>
  );
}
