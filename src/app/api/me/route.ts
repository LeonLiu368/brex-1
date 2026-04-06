import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionUser } from "@/lib/auth/get-session-user";
import { updateProfileSchema } from "@/lib/validation/profile";
import { unauthorized, badRequest, internalError, validationError } from "@/lib/http/errors";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, avatar_url, saved_number, created_at, updated_at")
    .eq("id", user.id)
    .single();

  if (error) {
    return internalError(error.message);
  }

  return NextResponse.json({ profile });
}

export async function PATCH(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON body");

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const updates: Record<string, string | number | null> = {};
  if (parsed.data.fullName !== undefined) updates.full_name = parsed.data.fullName;
  if (parsed.data.avatarUrl !== undefined) updates.avatar_url = parsed.data.avatarUrl;
  if (parsed.data.savedNumber !== undefined) updates.saved_number = parsed.data.savedNumber;

  if (Object.keys(updates).length === 0) {
    return badRequest("No fields to update");
  }

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id)
    .select("id, email, full_name, avatar_url, saved_number, created_at, updated_at")
    .single();

  if (error) {
    return internalError(error.message);
  }

  return NextResponse.json({ profile });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);

  if (error) {
    return internalError(error.message);
  }

  // Session cookie is now invalid; sign out on the server client side too.
  const supabase = await createClient();
  await supabase.auth.signOut();

  return NextResponse.json({ success: true });
}
