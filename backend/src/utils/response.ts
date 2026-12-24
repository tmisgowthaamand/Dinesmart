import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "./errors";

export function ok<T>(data: T, message = "Operation completed successfully", status = 200) {
  console.log(`[RES ${status}] ${message}`);
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
}

export function created<T>(data: T, message = "Resource created successfully") {
  return ok(data, message, 201);
}

export function fail(message: string, error?: string, status = 400) {
  console.error(`[ERR ${status}] ${message} | ${error ?? message}`);
  return NextResponse.json(
    {
      success: false,
      message,
      error: error ?? message,
    },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof AppError) {
    return fail(err.message, err.message, err.statusCode);
  }

  if (err instanceof ZodError) {
    const details = err.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join("; ");
    return fail("Validation failed", details, 400);
  }

  console.error("[ERR 500] Unhandled API Error:", err);
  return fail("An unexpected error occurred", "Internal server error", 500);
}
