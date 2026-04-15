import Link from "next/link";

const features = [
  { icon: "💬", title: "Comment Automation", desc: "Auto-DM anyone who comments a keyword on your post. Works on Feed, Reels, and Stories." },
  { icon: "🎯", title: "Keyword Triggers", desc: 'Set any word — "LINK", "FREE", "GUIDE" — DMs fire the instant someone comments.' },
  { icon: "📊", title: "Analytics Dashboard", desc: "See DMs sent, success rate, and which automations drive the most engagement." },
  { icon: "🔒", title: "Meta Official API", desc: "Built on Instagram Graph API. Compliant, safe, and reliable — not a workaround." },
  { icon: "🆓", title: "Free Forever Plan", desc: "500 DMs/month and 3 automations. No credit card. Just sign up and connect." },
  { icon: "🇮🇳", title: "Built for India", desc: "By an Indian creator who uses this exact tool. India-first support and context." },
];

const steps = [
  { step: "01", title: "Connect Instagram", desc: "Link your Professional account in one click. Takes 2 minutes." },
  { step: "02", title: "Set Your Keyword", desc: 'Pick a trigger word like "LINK" and write your DM template.' },
  { step: "03", title: "Watch It Work 🚀", desc: "Post content. Every keyword comment auto-triggers a DM. You do nothing." },
];

export default function ReplyDostPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 max-w-5xl mx-auto">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
            ← AI Transformations
          </Link>
          <span className="text-gray-200">/</span>
          <div className="flex items-center gap-1.5">
            <span className="text-lg">💬</span>
            <span className="font-bold text-gray-900">ReplyDost</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/replydost/pricing" className="text-sm text-gray-500 hover:text-gray-900">
            Pricing
          </Link>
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

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1.5 rounded-full text-sm font-medium mb-6">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse inline-block" />
          Live · Used by real creators · Free to start
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight">
          Every Comment Is a{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-pink-500">
            Missed Opportunity
          </span>
        </h1>
        <p className="text-xl text-gray-500 mt-6 max-w-2xl mx-auto leading-relaxed">
          I built ReplyDost to automate my own Instagram DMs. Auto-reply to every comment
          with a personalized message — links, offers, anything — in seconds. Zero manual effort.
        </p>
        <div className="flex items-center justify-center gap-3 mt-8 flex-wrap">
          <Link
            href="/sign-up"
            className="bg-brand-600 text-white px-6 py-3.5 rounded-xl font-semibold hover:bg-brand-700 transition-colors text-lg"
          >
            Start Free — No Credit Card
          </Link>
          <Link
            href="/replydost/pricing"
            className="text-gray-500 px-6 py-3.5 rounded-xl font-medium hover:text-gray-700 border border-gray-200 hover:border-gray-300 transition-colors text-lg"
          >
            See Pricing →
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">
          ✓ 500 DMs/month free &nbsp;·&nbsp; ✓ 3 automations free &nbsp;·&nbsp; ✓ No setup fees
        </p>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            3 Steps. Runs Forever.
          </h2>
          <div className="grid grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="text-4xl font-bold text-brand-200 mb-3">{s.step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Everything You Need
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-sm transition-shadow">
                <div className="text-2xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
                <p className="text-gray-500 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Built by creator */}
      <section className="bg-brand-50 py-16 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-brand-600 font-medium text-sm uppercase tracking-wide mb-3">
            A product by AI Transformations
          </p>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            I use this on my own Instagram
          </h2>
          <p className="text-gray-600 leading-relaxed">
            Every Reel I post with "comment LINK" is powered by ReplyDost. I built it to solve
            my own problem, then realized every creator needs the same thing. The code is open
            source. Use the hosted version free. Fork it if you want to self-host.
          </p>
          <Link
            href="/"
            className="inline-block mt-5 text-brand-600 font-medium hover:text-brand-700 text-sm"
          >
            Learn more about AI Transformations →
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6 text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Stop replying manually.
        </h2>
        <p className="text-gray-500 mb-8">Free forever. Setup in 5 minutes.</p>
        <Link
          href="/sign-up"
          className="bg-brand-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-brand-700 transition-colors"
        >
          Start Free Today
        </Link>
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
            <Link href="/replydost/pricing" className="hover:text-gray-600">Pricing</Link>
            <Link href="/sign-up" className="hover:text-gray-600">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
