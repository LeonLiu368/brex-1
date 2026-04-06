import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signUpSchema } from "@/lib/validation/auth";
import { badRequest, internalError, validationError } from "@/lib/http/errors";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON body");

  const parsed = signUpSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const { email, password, fullName, avatarUrl } = parsed.data;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        avatar_url: avatarUrl,
      },
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: error.status ?? 400 });
  }

  if (!data.user) {
    return internalError("Signup succeeded but no user was returned");
  }

  return NextResponse.json(
    {
      user: {
        id: data.user.id,
        email: data.user.email,
      },
    },
    { status: 201 }
  );
}
