import { apiRequest } from "./api";
import { RestaurantTable, TableStatus } from "@/types";

export const tableService = {
  getTables() {
    return apiRequest<RestaurantTable[]>("/tables");
  },

  createTable(data: { tableNumber: number; capacity: number; status?: TableStatus }) {
    return apiRequest<RestaurantTable>("/tables", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateTable(id: string, data: Partial<{ tableNumber: number; capacity: number; status: TableStatus }>) {
    return apiRequest<RestaurantTable>(`/tables/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  validateQr(token: string) {
    return apiRequest<RestaurantTable>(`/tables/qr/${encodeURIComponent(token)}`);
  },
};
