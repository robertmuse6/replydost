import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";

// PUT /api/automations/:id — update (toggle on/off, edit template, etc.)
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const supabase = createServiceClient();
  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("clerk_id", clerkId)
    .single();

  if (!user) return new NextResponse("User not found", { status: 404 });

  // Only allow updating fields that make sense — prevents privilege escalation
  const allowedFields = ["is_active", "trigger_keyword", "match_mode", "dm_template", "include_url"];
  const updateData: Record<string, unknown> = {};
  for (const field of allowedFields) {
    if (field in body) updateData[field] = body[field];
  }

  const { data: automation, error } = await supabase
    .from("automations")
    .update(updateData)
    .eq("id", id)
    .eq("user_id", user.id) // Ensures the user owns this automation
    .select()
    .single();

  if (error || !automation) {
    return new NextResponse("Not found or unauthorized", { status: 404 });
  }

  return NextResponse.json(automation);
}

// DELETE /api/automations/:id
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return new NextResponse("Unauthorized", { status: 401 });

  const { id } = await params;
  const supabase = createServiceClient();

  const { data: user } = await supabase
    .from("users")
    .select("id")
    .eq("clerk_id", clerkId)
    .single();

  if (!user) return new NextResponse("User not found", { status: 404 });

  const { error } = await supabase
    .from("automations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return new NextResponse("Not found or unauthorized", { status: 404 });

  return new NextResponse(null, { status: 204 });
}
