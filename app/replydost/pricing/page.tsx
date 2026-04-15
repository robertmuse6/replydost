"use client";

import Link from "next/link";
import { useState } from "react";

const plans = [
  {
    name: "Free",
    price: "₹0",
    period: "forever",
    highlight: false,
    waitlist: false,
    features: [
      "3 active automations",
      "500 DMs per month",
      "Exact keyword matching",
      "Basic analytics (total count)",
      "Personalize with {name}",
      '"Powered by ReplyDost" footer',
      "Community support",
    ],
    limitations: [
      "No lead collection",
      "No multi-step flows",
      "No Ask for Follow gate",
    ],
  },
  {
    name: "Pro",
    price: "₹499",
    period: "per month",
    highlight: true,
    waitlist: true,
    features: [
      "Unlimited automations",
      "Unlimited DMs",
      "Exact + Contains keyword matching",
      'Remove "Powered by" footer',
      "Full analytics dashboard + charts",
      "Lead collection (email/phone)",
      "2-step DM flows",
      "Ask for Follow gate",
      "Email support (48hr)",
    ],
    limitations: [],
  },
  {
    name: "Business",
    price: "₹1,499",
    period: "per month",
    highlight: false,
    waitlist: true,
    features: [
      "Everything in Pro",
      "Up to 5 Instagram accounts",
      "Unlimited multi-step flows",
      "Analytics CSV export",
      "Priority support (24hr)",
    ],
    limitations: [],
  },
];

function WaitlistButton({ plan }: { plan: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "open" | "loading" | "done">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setState("loading");
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, plan }),
      });
      if (!res.ok) throw new Error("Failed");
      setState("done");
    } catch {
      setError("Something went wrong. Try again.");
      setState("open");
    }
  }

  if (state === "done") {
    return (
      <div className="text-center py-2.5 text-sm text-green-700 font-medium bg-green-50 rounded-xl">
        ✓ You&apos;re on the list!
      </div>
    );
  }

  if (state === "open" || state === "loading") {
    return (
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-400"
        />
        {error && <p className="text-red-500 text-xs">{error}</p>}
        <button
          type="submit"
          disabled={state === "loading"}
          className="w-full bg-brand-600 text-white py-2.5 rounded-xl font-medium text-sm hover:bg-brand-700 transition-colors disabled:opacity-60"
        >
          {state === "loading" ? "Joining..." : "Join Waitlist →"}
        </button>
      </form>
    );
  }

  return (
    <button
      onClick={() => setState("open")}
      className="block w-full text-center py-2.5 rounded-xl font-medium text-sm bg-brand-600 text-white hover:bg-brand-700 transition-colors"
    >
      Join Waitlist — Notify Me
    </button>
  );
}

export default function ReplyDostPricingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 max-w-5xl mx-auto">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
            ← AI Transformations
          </Link>
          <span className="text-gray-200">/</span>
          <Link href="/replydost" className="flex items-center gap-1.5">
            <span className="text-lg">💬</span>
            <span className="font-bold text-gray-900">ReplyDost</span>
          </Link>
          <span className="text-gray-200">/</span>
          <span className="text-sm text-gray-500">Pricing</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/sign-in" className="text-sm text-gray-500 hover:text-gray-900">
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Start Free
          </Link>
        </div>
      </nav>

      {/* Header */}
      <section className="max-w-4xl mx-auto px-6 pt-16 pb-12 text-center">
        <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full text-sm font-medium mb-5">
          🚀 Paid plans launching soon — join the waitlist for early access
        </div>
        <h1 className="text-4xl font-bold text-gray-900">Simple, honest pricing</h1>
        <p className="text-lg text-gray-500 mt-4">
          Start free — forever. Paid plans drop soon with early-bird pricing.
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Annual plans will save 33%: Pro ₹3,999/year · Business ₹11,999/year
        </p>
      </section>

      {/* Plans */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-6 flex flex-col ${
                plan.highlight
                  ? "border-brand-500 ring-2 ring-brand-500 bg-brand-50"
                  : "border-gray-200 bg-white"
              }`}
            >
              {plan.highlight && (
                <div className="text-center mb-4">
                  <span className="bg-brand-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    Most Popular
                  </span>
                </div>
              )}

              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900">{plan.name}</h2>
                <div className="mt-2">
                  <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-gray-400 text-sm ml-1">{plan.period}</span>
                </div>
              </div>

              <div className="mb-6">
                {plan.waitlist ? (
                  <WaitlistButton plan={plan.name} />
                ) : (
                  <Link
                    href="/sign-up"
                    className="block text-center py-2.5 rounded-xl font-medium text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Start Free — No Credit Card
                  </Link>
                )}
              </div>

              <ul className="space-y-2.5 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-green-500 shrink-0 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
                {plan.limitations.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-400">
                    <span className="shrink-0 mt-0.5">✕</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 text-center mb-8">
            Common Questions
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "Do I need a credit card for the free plan?",
                a: "No. The free plan is genuinely free, forever. No credit card required. Just sign up and connect Instagram.",
              },
              {
                q: "When will paid plans be available?",
                a: "Soon. Join the waitlist on Pro or Business and you'll be the first to know — with an early-bird discount.",
              },
              {
                q: "What Instagram account type do I need?",
                a: "You need an Instagram Professional account (Creator or Business) linked to a Facebook Page. Personal accounts are not supported by Meta's API.",
              },
              {
                q: "What payment methods will you accept?",
                a: "UPI, debit cards, credit cards, and net banking. All Indian payment methods will be supported.",
              },
              {
                q: "Is the code open source?",
                a: "Yes. The codebase is on GitHub. You can self-host if you want — or just use the free hosted version.",
              },
            ].map((faq) => (
              <div key={faq.q}>
                <h3 className="font-medium text-gray-900 mb-1">{faq.q}</h3>
                <p className="text-gray-500 text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <div className="flex items-center gap-1">
            <span>💬 ReplyDost · Part of</span>
            <Link href="/" className="text-brand-500 hover:text-brand-600 ml-1">
              AI Transformations
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/replydost" className="hover:text-gray-600">Product</Link>
            <Link href="/sign-up" className="hover:text-gray-600">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
