import { NextRequest } from "next/server";
import { menuController } from "@/controllers/menu.controller";

export async function GET(req: NextRequest) {
  return menuController.listMenuItems(req);
}

export async function POST(req: NextRequest) {
  return menuController.createMenuItem(req);
}
