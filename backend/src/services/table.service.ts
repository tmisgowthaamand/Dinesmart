import { TableStatus } from "@prisma/client";
import { tableRepository } from "@/repositories/table.repository";
import { ConflictError, NotFoundError } from "@/utils/errors";
import { generateQrDataUrl, generateQrToken } from "@/utils/qr";

export const tableService = {
  async listTables() {
    const tables = await tableRepository.findAll();
    const appUrl = process.env.FRONTEND_URL || "http://localhost:3000";

    return Promise.all(
      tables.map(async (table) => ({
        ...table,
        qrUrl: `${appUrl}/table/${table.qrToken}`,
        qrDataUrl: await generateQrDataUrl(`${appUrl}/table/${table.qrToken}`),
      }))
    );
  },

  async createTable(data: { tableNumber: number; capacity: number; status?: TableStatus }) {
    const existing = await tableRepository.findByNumber(data.tableNumber);
    if (existing) {
      throw new ConflictError(`Table ${data.tableNumber} already exists`);
    }
    const qrToken = generateQrToken(data.tableNumber);
    return tableRepository.create({
      tableNumber: data.tableNumber,
      capacity: data.capacity,
      status: data.status ?? TableStatus.AVAILABLE,
      qrToken,
    });
  },

  async updateTable(id: string, data: Partial<{ tableNumber: number; capacity: number; status: TableStatus }>) {
    const table = await tableRepository.findById(id);
    if (!table) throw new NotFoundError("Table not found");
    return tableRepository.update(id, data);
  },

  async validateQrToken(token: string) {
    const table = await tableRepository.findByQrToken(token);
    if (!table) {
      throw new NotFoundError("Invalid or expired table QR code");
    }
    return table;
  },
};
