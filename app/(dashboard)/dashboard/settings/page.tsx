import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import { UserButton } from "@clerk/nextjs";

export default async function SettingsPage() {
  const { userId: clerkId } = await auth();
  const supabase = createServiceClient();

  const { data: user } = await supabase
    .from("users")
    .select("id, plan, email, name, razorpay_subscription_id")
    .eq("clerk_id", clerkId!)
    .single();

  const { data: connection } = await supabase
    .from("platform_connections")
    .select("*")
    .eq("user_id", user?.id ?? "")
    .eq("platform", "instagram")
    .single();

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      </div>

      {/* Account */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Account</h2>
        <div className="flex items-center gap-3">
          <UserButton />
          <div>
            <p className="font-medium text-gray-900">{user?.name || "Your account"}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>
      </section>

      {/* Instagram Connection */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Instagram Connection</h2>
        {connection ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {connection.platform_avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={connection.platform_avatar}
                  alt="Profile"
                  className="w-10 h-10 rounded-full"
                />
              )}
              <div>
                <p className="font-medium text-gray-900">@{connection.platform_username}</p>
                <p className="text-sm text-gray-500">
                  {(connection.metadata as { follower_count?: number })?.follower_count?.toLocaleString("en-IN") ?? "—"} followers
                </p>
              </div>
            </div>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
              Connected
            </span>
          </div>
        ) : (
          <div>
            <p className="text-sm text-gray-500 mb-3">
              No Instagram account connected yet.
            </p>
            <a
              href="/api/auth/instagram"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90"
            >
              Connect Instagram
            </a>
          </div>
        )}
        {connection && (
          <p className="text-xs text-gray-400">
            Token expires:{" "}
            {connection.token_expires_at
              ? new Date(connection.token_expires_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "Unknown"}{" "}
            (auto-refreshed)
          </p>
        )}
      </section>

      {/* Plan & Billing */}
      <section className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="font-semibold text-gray-900">Plan & Billing</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900 capitalize">
              {user?.plan} Plan
            </p>
            <p className="text-sm text-gray-500">
              {user?.plan === "free"
                ? "500 DMs/month • 3 automations • Powered-by footer"
                : "Unlimited DMs • Unlimited automations • No footer"}
            </p>
          </div>
          {user?.plan === "free" ? (
            <a
              href="/pricing"
              className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand-700"
            >
              Upgrade
            </a>
          ) : (
            <span className="text-xs bg-brand-100 text-brand-700 px-2 py-1 rounded-full font-medium">
              Pro
            </span>
          )}
        </div>
      </section>
    </div>
  );
}
