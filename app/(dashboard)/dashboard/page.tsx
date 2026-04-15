import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { FREE_TIER_DM_LIMIT, UPGRADE_PROMPTS } from "@/lib/constants";

export default async function DashboardPage() {
  const { userId: clerkId } = await auth();
  const supabase = createServiceClient();

  const { data: user } = await supabase
    .from("users")
    .select("id, plan, dm_count_this_month, test_variant")
    .eq("clerk_id", clerkId!)
    .single();

  const { data: connection } = await supabase
    .from("platform_connections")
    .select("platform_username, platform_name, platform_avatar, metadata")
    .eq("user_id", user?.id ?? "")
    .eq("platform", "instagram")
    .eq("is_active", true)
    .single();

  const { data: automations } = await supabase
    .from("automations")
    .select("id, trigger_keyword, is_active, total_dms_sent, post_thumbnail, post_id")
    .eq("user_id", user?.id ?? "")
    .order("created_at", { ascending: false });

  const dmUsage = user?.dm_count_this_month ?? 0;
  const dmLimit = FREE_TIER_DM_LIMIT;
  const usagePercent = Math.min((dmUsage / dmLimit) * 100, 100);
  const isNearLimit = user?.plan === "free" && usagePercent >= 80;
  const isAtLimit = user?.plan === "free" && dmUsage >= dmLimit;
  const upgradePrompt = UPGRADE_PROMPTS[user?.test_variant ?? "A"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {connection
              ? `Connected as @${connection.platform_username}`
              : "Connect Instagram to get started"}
          </p>
        </div>
        <Link
          href="/dashboard/automations/new"
          className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          + New Automation
        </Link>
      </div>

      {/* Connect Instagram CTA (if not connected) */}
      {!connection && (
        <div className="bg-brand-50 border border-brand-200 rounded-xl p-6 text-center">
          <div className="text-4xl mb-3">📱</div>
          <h2 className="font-semibold text-gray-900 mb-1">Connect your Instagram</h2>
          <p className="text-gray-500 text-sm mb-4">
            You need a Professional (Creator or Business) Instagram account linked to a
            Facebook Page.
          </p>
          <a
            href="/api/auth/instagram"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-2.5 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Connect Instagram
          </a>
        </div>
      )}

      {/* Free tier usage warning */}
      {(isNearLimit || isAtLimit) && (
        <div
          className={`border rounded-xl p-5 ${isAtLimit ? "bg-red-50 border-red-200" : "bg-yellow-50 border-yellow-200"}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className={`font-semibold ${isAtLimit ? "text-red-800" : "text-yellow-800"}`}>
                {isAtLimit
                  ? "🚫 Monthly DM limit reached"
                  : `⚠️ ${upgradePrompt.headline}`}
              </p>
              <p className={`text-sm mt-1 ${isAtLimit ? "text-red-600" : "text-yellow-700"}`}>
                {dmUsage}/{dmLimit} DMs used this month
              </p>
            </div>
            <Link
              href="/pricing"
              className={`shrink-0 text-sm font-medium px-4 py-2 rounded-lg ${
                isAtLimit
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-yellow-600 text-white hover:bg-yellow-700"
              } transition-colors`}
            >
              {upgradePrompt.cta}
            </Link>
          </div>
          {!isAtLimit && (
            <div className="mt-3 bg-yellow-200 rounded-full h-2">
              <div
                className="bg-yellow-500 h-2 rounded-full transition-all"
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Stats row */}
      {connection && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500">DMs Sent</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {automations?.reduce((sum, a) => sum + a.total_dms_sent, 0) ?? 0}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">All time</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500">Automations</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">
              {automations?.filter((a) => a.is_active).length ?? 0}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">Active</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500">This Month</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{dmUsage}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {user?.plan === "free" ? `of ${dmLimit} free` : "unlimited"}
            </p>
          </div>
        </div>
      )}

      {/* Automations list */}
      {connection && (
        <div>
          <h2 className="text-base font-semibold text-gray-900 mb-3">Your Automations</h2>
          {!automations || automations.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-gray-300 p-10 text-center">
              <p className="text-4xl mb-3">🤖</p>
              <p className="font-medium text-gray-700">No automations yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Create your first automation to start auto-replying to comments.
              </p>
              <Link
                href="/dashboard/automations/new"
                className="inline-block mt-4 bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700"
              >
                Create Automation
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {automations.map((automation) => (
                <div
                  key={automation.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4"
                >
                  {automation.post_thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={automation.post_thumbnail}
                      alt="Post"
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 text-gray-400 text-xl">
                      📄
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900">
                      Keyword:{" "}
                      <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-sm">
                        {automation.trigger_keyword}
                      </span>
                    </p>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {automation.total_dms_sent} DMs sent •{" "}
                      {automation.post_id ? "Specific post" : "All new posts"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        automation.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {automation.is_active ? "Active" : "Paused"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
