import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";

export default async function AnalyticsPage() {
  const { userId: clerkId } = await auth();
  const supabase = createServiceClient();

  const { data: user } = await supabase
    .from("users")
    .select("id, plan")
    .eq("clerk_id", clerkId!)
    .single();

  // Last 30 days of DM logs
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data: recentDms } = await supabase
    .from("dm_logs")
    .select("id, status, sent_at, automation_id, recipient_username, created_at")
    .eq("user_id", user?.id ?? "")
    .gte("created_at", thirtyDaysAgo)
    .order("created_at", { ascending: false })
    .limit(50);

  const sent = recentDms?.filter((d) => d.status === "sent").length ?? 0;
  const failed = recentDms?.filter((d) => d.status === "failed").length ?? 0;
  const queued = recentDms?.filter((d) => d.status === "queued").length ?? 0;
  const total = recentDms?.length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-500 text-sm mt-0.5">Last 30 days</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total DMs", value: total, color: "text-gray-900" },
          { label: "Sent", value: sent, color: "text-green-600" },
          { label: "Failed", value: failed, color: "text-red-500" },
          { label: "Queued", value: queued, color: "text-yellow-600" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent DM log */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3">Recent DMs</h2>
        {!recentDms || recentDms.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500">
            No DMs sent yet. Create an automation and post your first trigger comment!
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Recipient
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recentDms.map((dm) => (
                  <tr key={dm.id}>
                    <td className="px-4 py-3 text-gray-700">
                      @{dm.recipient_username || "unknown"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          dm.status === "sent"
                            ? "bg-green-100 text-green-700"
                            : dm.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : dm.status === "queued"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {dm.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      {new Date(dm.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {user?.plan === "free" && (
        <div className="bg-brand-50 border border-brand-200 rounded-xl p-5 text-center">
          <p className="font-medium text-brand-800">
            Want per-automation breakdown, daily charts, and CSV export?
          </p>
          <p className="text-sm text-brand-600 mt-1">Upgrade to Pro for full analytics.</p>
          <a
            href="/pricing"
            className="inline-block mt-3 bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700"
          >
            Upgrade to Pro → ₹499/mo
          </a>
        </div>
      )}
    </div>
  );
}
