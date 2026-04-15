"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewAutomationPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    trigger_keyword: "",
    match_mode: "exact",
    dm_template: "",
    include_url: "",
    post_id: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        trigger_keyword: form.trigger_keyword.trim().toUpperCase(),
        include_url: form.include_url || null,
        post_id: form.post_id || null,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      if (data.error === "free_limit_reached") {
        setError(`Free tier allows ${data.limit} active automations. Upgrade to Pro for unlimited.`);
      } else if (data.error === "no_instagram_connection") {
        setError("Please connect your Instagram account first.");
      } else {
        setError("Something went wrong. Please try again.");
      }
      setLoading(false);
      return;
    }

    router.push("/dashboard?created=true");
  }

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-3">New Automation</h1>
        <p className="text-gray-500 text-sm mt-1">
          When someone comments a keyword on your post, they&apos;ll automatically receive your DM.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Trigger Keyword */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Trigger Keyword
          </label>
          <input
            type="text"
            placeholder="e.g. LINK, FREE, GUIDE"
            value={form.trigger_keyword}
            onChange={(e) => setForm({ ...form, trigger_keyword: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 uppercase"
            required
          />
          <p className="text-xs text-gray-400 mt-1">
            Case-insensitive. &quot;LINK&quot; will match &quot;link&quot;, &quot;Link&quot;, &quot;LINK&quot;.
          </p>
        </div>

        {/* Match Mode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Match Mode
          </label>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="exact"
                checked={form.match_mode === "exact"}
                onChange={() => setForm({ ...form, match_mode: "exact" })}
                className="accent-brand-600"
              />
              <span className="text-sm text-gray-700">
                Exact word{" "}
                <span className="text-gray-400 text-xs">(recommended)</span>
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="contains"
                checked={form.match_mode === "contains"}
                onChange={() => setForm({ ...form, match_mode: "contains" })}
                className="accent-brand-600"
              />
              <span className="text-sm text-gray-700">Contains keyword</span>
            </label>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {form.match_mode === "exact"
              ? "Only matches if the comment IS the keyword (or starts with it as a whole word)."
              : "Matches if the comment CONTAINS the keyword anywhere."}
          </p>
        </div>

        {/* DM Template */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            DM Message
          </label>
          <textarea
            placeholder="Hey {name}! Here's the link you asked for 👇"
            value={form.dm_template}
            onChange={(e) => setForm({ ...form, dm_template: e.target.value })}
            rows={4}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            required
          />
          <p className="text-xs text-gray-400 mt-1">
            Use <code className="bg-gray-100 px-1 rounded">{"{name}"}</code> to personalize with the commenter&apos;s name.
          </p>
        </div>

        {/* URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Link to Include{" "}
            <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="url"
            placeholder="https://yourwebsite.com/free-guide"
            value={form.include_url}
            onChange={(e) => setForm({ ...form, include_url: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {/* Preview */}
        {(form.dm_template || form.include_url) && (
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Preview
            </p>
            <div className="bg-white rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-700 whitespace-pre-wrap">
              {form.dm_template.replace("{name}", "Priya")}
              {form.include_url && `\n\n${form.include_url}`}
              {"\n\n✨ Sent via ReplyDost — Free DM automation for creators → ai-transformations.org/replydost"}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              The footer is added automatically on the free tier. Upgrade to Pro to remove it.
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-600 text-white py-3 rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Creating..." : "Create Automation"}
        </button>
      </form>
    </div>
  );
}
