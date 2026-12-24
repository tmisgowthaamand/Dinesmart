import { NextRequest } from "next/server";
import { tableController } from "@/controllers/table.controller";

export async function GET(_req: NextRequest, context: { params: Promise<{ token: string }> }) {
  const { token } = await context.params;
  return tableController.validateQr(token);
}
