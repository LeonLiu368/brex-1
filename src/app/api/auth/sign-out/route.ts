import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { internalError } from "@/lib/http/errors";

export async function POST() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    return internalError(error.message);
  }

  return NextResponse.json({ success: true });
}
