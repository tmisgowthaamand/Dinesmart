import { NextRequest } from "next/server";
import { tableController } from "@/controllers/table.controller";

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return tableController.updateTable(req, id);
}
