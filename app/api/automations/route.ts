import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import { FREE_TIER_AUTOMATION_LIMIT } from "@/lib/constants";

// GET /api/automations — list the current user's automations
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

  const supabase = createServiceClient();
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("clerk_id", clerkId)
    .single();

  if (!user) return new NextResponse("User not found", { status: 404 });

  const { data: automations, error } = await supabase
    .from("automations")
    .select("*, platform_connections(platform_username, platform_avatar)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return new NextResponse("Database error", { status: 500 });

  return NextResponse.json(automations);
}

// POST /api/automations — create a new automation
export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

  const body = await req.json();
  const { post_id, post_url, post_thumbnail, trigger_keyword, match_mode, dm_template, include_url } = body;

  if (!trigger_keyword || !dm_template) {
    return new NextResponse("Missing required fields", { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: user } = await supabase
    .from("users")
    .select("id, plan")
    .eq("clerk_id", clerkId)
    .single();

  if (!user) return new NextResponse("User not found", { status: 404 });

  // Enforce free tier automation limit
  if (user.plan === "free") {
    const { count } = await supabase
      .from("automations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_active", true);

    if (count !== null && count >= FREE_TIER_AUTOMATION_LIMIT) {
      return NextResponse.json(
        { error: "free_limit_reached", limit: FREE_TIER_AUTOMATION_LIMIT },
        { status: 403 }
      );
    }
  }

  // Get the user's Instagram connection
  const { data: connection } = await supabase
    .from("platform_connections")
    .select("id")
    .eq("user_id", user.id)
    .eq("platform", "instagram")
    .eq("is_active", true)
    .single();

  if (!connection) {
    return NextResponse.json(
      { error: "no_instagram_connection" },
      { status: 400 }
    );
  }

  const { data: automation, error } = await supabase
    .from("automations")
    .insert({
      user_id: user.id,
      connection_id: connection.id,
      post_id: post_id || null,
      post_url: post_url || null,
      post_thumbnail: post_thumbnail || null,
      trigger_keyword: trigger_keyword.trim().toUpperCase(),
      match_mode: match_mode || "exact",
      dm_template: dm_template.trim(),
      include_url: include_url || null,
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to create automation:", error);
    return new NextResponse("Database error", { status: 500 });
  }

  return NextResponse.json(automation, { status: 201 });
}
