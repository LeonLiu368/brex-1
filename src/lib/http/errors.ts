import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function unauthorized(message = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

export function validationError(error: ZodError) {
  return NextResponse.json(
    { error: "Validation failed", issues: error.flatten().fieldErrors },
    { status: 422 }
  );
}

export function internalError(message = "Internal server error") {
  return NextResponse.json({ error: message }, { status: 500 });
}
