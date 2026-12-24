import { NextRequest } from "next/server";
import { menuController } from "@/controllers/menu.controller";

export async function GET() {
  return menuController.listCategories();
}

export async function POST(req: NextRequest) {
  return menuController.createCategory(req);
}
