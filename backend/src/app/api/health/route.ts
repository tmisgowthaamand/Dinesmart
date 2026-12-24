import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/utils/response";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return ok(
      {
        status: "healthy",
        database: "connected",
        timestamp: new Date().toISOString(),
      },
      "DineSmart backend is healthy"
    );
  } catch (err) {
    console.error("[Health Check Error]", err);
    return fail("Backend database connection unavailable", "Database unreachable", 503);
  }
}
