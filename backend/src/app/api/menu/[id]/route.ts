import { NextRequest } from "next/server";
import { menuController } from "@/controllers/menu.controller";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return menuController.getMenuItem(id);
}

export async function PATCH(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return menuController.updateMenuItem(req, id);
}

export async function DELETE(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  return menuController.deleteMenuItem(id);
}
