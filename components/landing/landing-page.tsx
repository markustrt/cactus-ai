"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Check, Dumbbell, ListChecks, LockKeyhole, Sparkles, Timer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const features = [
  {
    icon: Brain,
    title: "AI daily planning",
    text: "Turn energy, time, goals, and task load into a realistic operating plan.",
  },
  {
    icon: Timer,
    title: "Focus sessions",
    text: "Run distraction-free blocks with streaks and session completion tracking.",
  },
  {
    icon: Dumbbell,
    title: "Energy-based workouts",
    text: "Generate short movement sessions matched to your capacity and available time.",
  },
  {
    icon: ListChecks,
    title: "Task intelligence",
    text: "Prioritize work by importance, estimate, status, and energy fit.",
  },
];

const pricing = [
  {
    name: "Solo",
    price: "$0",
    description: "Authenticated planning for individual performance.",
    perks: ["Private dashboard", "Task database", "Planner workflow"],
  },
  {
    name: "Pro",
    price: "$12",
    description: "Save plans, sessions, and movement history to Supabase.",
    perks: ["Google login", "Plan history", "Focus sessions", "Workout history"],
    featured: true,
  },
];

function DemoPreview() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] border border-white/[0.12] bg-[#07100a]/[0.84] p-3 shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
    >
      <div className="rounded-[1.5rem] border border-white/10 bg-black/30 p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary">Today</p>
            <h3 className="mt-1 text-xl font-semibold">Performance OS</h3>
          </div>
          <Badge>Private workspace</Badge>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
            <LockKeyhole className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-semibold">Auth</p>
            <p className="text-xs text-muted-foreground">Google login</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.06] p-3">
            <ListChecks className="size-5 text-teal-200" />
            <p className="mt-3 text-2xl font-semibold">DB</p>
            <p className="text-xs text-muted-foreground">Supabase tasks</p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/10 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Sparkles className="size-4" />
            Product flow
          </div>
          <p className="mt-2 text-sm leading-6 text-green-50/[0.84]">
            Sign in, add real tasks, generate a plan, then run a tracked focus session.
          </p>
        </div>

        <div className="mt-4 space-y-3">
          {[
            ["Create tasks", 34],
            ["Generate plan", 66],
            ["Focus mode", 100],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-white/[0.055] p-3">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>{label}</span>
                <span className="text-muted-foreground">{value === 34 ? "Required" : value === 66 ? "Next" : "Tracked"}</span>
              </div>
              <Progress value={Number(value)} />
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="app-grid pointer-events-none fixed inset-0" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/[0.12] text-lg font-black text-primary">
            C
          </span>
          <span className="font-semibold">Cactus AI</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/login">Open app</Link>
          </Button>
        </nav>
      </header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl items-center gap-10 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="max-w-3xl"
        >
          <Badge className="mb-5">AI productivity PWA</Badge>
          <h1 className="max-w-4xl text-6xl font-semibold leading-[0.95] sm:text-7xl lg:text-8xl">Cactus AI</h1>
          <p className="mt-5 max-w-xl text-xl leading-8 text-green-50/[0.82] sm:text-2xl">
            Grow your focus. Optimize your day.
          </p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            A premium personal performance system for planning, task pressure, focus blocks, energy, and movement.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/login">
                Sign in
                <ArrowRight className="size-5" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/login">Start onboarding</Link>
            </Button>
          </div>
        </motion.div>

        <DemoPreview />
      </section>

      <section className="relative z-10 border-y border-white/10 bg-black/[0.18] py-16 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">Core system</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Built for calm intensity.</h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.article
                  key={feature.title}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  className="glass-panel rounded-xl p-5 transition hover:-translate-y-0.5"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{feature.text}</p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative z-10 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary">Pricing</p>
              <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Start free, grow into sync.</h2>
            </div>
            <p className="text-sm leading-6 text-muted-foreground lg:text-right">
              Cactus AI starts with authentication, then builds plans from each user&apos;s own Supabase data.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {pricing.map((plan) => (
              <motion.article
                key={plan.name}
                className={`glass-panel rounded-xl p-6 transition hover:-translate-y-0.5 ${plan.featured ? "border-primary/[0.35] shadow-[0_0_70px_rgba(74,222,128,0.16)]" : ""}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold">{plan.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                  </div>
                  {plan.featured ? <Badge>Best fit</Badge> : null}
                </div>
                <p className="mt-6 text-4xl font-semibold">
                  {plan.price}
                  <span className="text-sm font-normal text-muted-foreground">/mo</span>
                </p>
                <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                  {plan.perks.map((perk) => (
                    <li key={perk} className="flex items-center gap-3">
                      <Check className="size-4 text-primary" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
