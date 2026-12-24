import { NextRequest } from "next/server";
import { tableController } from "@/controllers/table.controller";

export async function GET() {
  return tableController.listTables();
}

export async function POST(req: NextRequest) {
  return tableController.createTable(req);
}
