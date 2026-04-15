import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getRecentPosts } from "@/lib/instagram/api";

// GET /api/instagram/posts — fetch the user's recent IG posts for the post picker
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

  const { data: connection } = await supabase
    .from("platform_connections")
    .select("platform_user_id, access_token")
    .eq("user_id", user.id)
    .eq("platform", "instagram")
    .eq("is_active", true)
    .single();

  if (!connection) {
    return NextResponse.json({ error: "no_instagram_connection" }, { status: 400 });
  }

  const posts = await getRecentPosts(connection.platform_user_id, connection.access_token);
  return NextResponse.json(posts);
}
