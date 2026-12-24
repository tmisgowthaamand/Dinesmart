import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { tableService } from "@/services/table.service";
import { createTableSchema, updateTableSchema } from "@/validations/reservation.schema";
import { requireRoles } from "@/middleware/role.middleware";
import { created, handleApiError, ok } from "@/utils/response";

export const tableController = {
  async listTables() {
    try {
      const tables = await tableService.listTables();
      return ok(tables, "Tables retrieved successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async createTable(req: NextRequest) {
    try {
      await requireRoles(Role.ADMIN);
      const body = await req.json();
      const parsed = createTableSchema.parse(body);
      const table = await tableService.createTable(parsed);
      return created(table, "Table created successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async updateTable(req: NextRequest, id: string) {
    try {
      await requireRoles(Role.ADMIN, Role.CASHIER);
      const body = await req.json();
      const parsed = updateTableSchema.parse(body);
      const table = await tableService.updateTable(id, parsed);
      return ok(table, "Table updated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },

  async validateQr(token: string) {
    try {
      const table = await tableService.validateQrToken(token);
      return ok(table, "Table QR validated successfully");
    } catch (err) {
      return handleApiError(err);
    }
  },
};
