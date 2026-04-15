import Link from "next/link";

const products = [
  {
    name: "ReplyDost",
    tagline: "Instagram DM Automation",
    desc: "Auto-reply to every comment with a personalized DM. Free forever. 500 DMs/month.",
    href: "/replydost",
    status: "live",
    emoji: "💬",
  },
  {
    name: "ContentOS",
    tagline: "AI Content Planner",
    desc: "Plan, generate, and schedule your content across platforms using AI.",
    href: "#",
    status: "coming",
    emoji: "📅",
  },
  {
    name: "ConsultBot",
    tagline: "AI Consulting Frameworks",
    desc: "119 real business transformation frameworks from PwC, turned into AI workflows.",
    href: "#",
    status: "coming",
    emoji: "🧠",
  },
];

const pillars = [
  { icon: "🔀", title: "Career Crossroads", desc: "Leaving corporate to build with AI" },
  { icon: "🏗️", title: "Building in Public", desc: "Every product, every mistake, documented" },
  { icon: "🤖", title: "AI + Consulting", desc: "119 PwC case studies turned into AI systems" },
  { icon: "🇮🇳", title: "India-First Insights", desc: "Making money online from India" },
  { icon: "🛠️", title: "Practical Tools", desc: "Tools I build and ship for creators" },
  { icon: "🧘", title: "Mindset & Philosophy", desc: "The thinking behind the doing" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-gray-100 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-gray-900 tracking-tight">
            AI<span className="text-brand-600">Transformations</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/replydost" className="text-sm text-gray-500 hover:text-gray-900">
            ReplyDost
          </Link>
          <Link
            href="/sign-up"
            className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Get Started Free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-3 py-1.5 rounded-full text-sm font-medium mb-6">
          <span>🇮🇳</span> Ex-PwC Consultant · Building in Public · India
        </div>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight">
          AI Tools Built by a{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-pink-500">
            Consultant-Creator
          </span>
        </h1>
        <p className="text-xl text-gray-500 mt-6 max-w-2xl mx-auto leading-relaxed">
          I left PwC with 119 transformation case studies and one question: can I build real AI
          products that help people, in public, from India? This is where I document the answer.
        </p>
        <div className="flex items-center justify-center gap-3 mt-8 flex-wrap">
          <Link
            href="/replydost"
            className="bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-700 transition-colors"
          >
            Try ReplyDost Free →
          </Link>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium hover:border-gray-300 transition-colors"
          >
            Follow the Build 📸
          </a>
        </div>
      </section>

      {/* Products */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">The Product Suite</h2>
            <p className="text-gray-500 mt-2">
              Each tool solves a problem I faced. Shipped live, used by real creators.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            {products.map((p) => (
              <div
                key={p.name}
                className={`bg-white rounded-2xl border p-6 flex flex-col ${
                  p.status === "live"
                    ? "border-brand-200 shadow-sm"
                    : "border-gray-100 opacity-70"
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <span className="text-3xl">{p.emoji}</span>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      p.status === "live"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {p.status === "live" ? "Live" : "Coming Soon"}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 text-lg">{p.name}</h3>
                <p className="text-sm text-brand-600 font-medium mb-2">{p.tagline}</p>
                <p className="text-gray-500 text-sm flex-1">{p.desc}</p>
                {p.status === "live" ? (
                  <Link
                    href={p.href}
                    className="mt-4 text-center text-sm font-medium text-brand-600 hover:text-brand-700"
                  >
                    Try free →
                  </Link>
                ) : (
                  <p className="mt-4 text-xs text-gray-400 text-center">In development</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Content Pillars */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">What I Write & Talk About</h2>
            <p className="text-gray-500 mt-2">
              Six things I know well enough to teach — and learn from teaching.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="flex items-start gap-3 bg-gray-50 rounded-xl p-4"
              >
                <span className="text-2xl shrink-0">{p.icon}</span>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{p.title}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Story */}
      <section className="bg-brand-50 py-20 px-6">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-brand-200 flex items-center justify-center text-2xl shrink-0">
              👤
            </div>
            <div>
              <p className="font-bold text-gray-900">The Founder</p>
              <p className="text-brand-600 text-sm">Ex-PwC · MBA Admit · Creator · Builder</p>
            </div>
          </div>
          <p className="text-gray-700 leading-relaxed text-lg">
            "I spent years helping Fortune 500 companies transform their operations at PwC. 119
            case studies. Millions in consulting fees. Then I asked: what if I applied the same
            thinking to building products for people like me — creators, consultants, and
            side-hustlers in India who want to use AI but don't know where to start?"
          </p>
          <p className="text-gray-700 leading-relaxed mt-4">
            "AI Transformations is my answer. Every tool I ship here solves a problem I faced.
            Every post I write documents exactly how I did it. No gatekeeping."
          </p>
          <div className="flex items-center gap-3 mt-6">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90"
            >
              Follow on Instagram
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:border-gray-400"
            >
              Connect on LinkedIn
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between text-sm text-gray-400">
          <span>© {new Date().getFullYear()} AI Transformations · Built in India 🇮🇳</span>
          <div className="flex items-center gap-4">
            <Link href="/replydost" className="hover:text-gray-600">ReplyDost</Link>
            <Link href="/sign-in" className="hover:text-gray-600">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
