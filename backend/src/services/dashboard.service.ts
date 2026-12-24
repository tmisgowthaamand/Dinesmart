import { OrderStatus, PaymentStatus, ReservationStatus, Role, TableStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const dashboardService = {
  async getAdminDashboard() {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 86400000);

    const [
      totalRevenueAgg,
      todayRevenueAgg,
      totalOrders,
      pendingOrders,
      completedOrders,
      availableTables,
      occupiedTables,
      totalCustomers,
      upcomingReservations,
      recentOrders,
      topOrderItems,
      recentPayments,
    ] = await Promise.all([
      prisma.payment.aggregate({
        where: { status: PaymentStatus.PAID },
        _sum: { amount: true },
      }),
      prisma.payment.aggregate({
        where: { status: PaymentStatus.PAID, createdAt: { gte: startOfToday } },
        _sum: { amount: true },
      }),
      prisma.order.count(),
      prisma.order.count({
        where: { status: { in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING] } },
      }),
      prisma.order.count({ where: { status: OrderStatus.COMPLETED } }),
      prisma.restaurantTable.count({ where: { status: TableStatus.AVAILABLE } }),
      prisma.restaurantTable.count({ where: { status: TableStatus.OCCUPIED } }),
      prisma.user.count({ where: { role: Role.CUSTOMER } }),
      prisma.reservation.count({
        where: { status: ReservationStatus.CONFIRMED, startTime: { gte: now } },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          table: { select: { tableNumber: true } },
          user: { select: { name: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.orderItem.groupBy({
        by: ["menuItemId"],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
      prisma.payment.findMany({
        where: { status: PaymentStatus.PAID, createdAt: { gte: sevenDaysAgo } },
        select: { amount: true, createdAt: true },
      }),
    ]);

    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: topOrderItems.map((t) => t.menuItemId) } },
      select: { id: true, name: true, price: true, isVeg: true },
    });
    const menuMap = new Map(menuItems.map((m) => [m.id, m]));

    const popularDishes = topOrderItems.map((item) => {
      const info = menuMap.get(item.menuItemId);
      return {
        menuItemId: item.menuItemId,
        name: info?.name ?? "Dish",
        price: Number(info?.price ?? 0),
        isVeg: info?.isVeg ?? true,
        quantitySold: item._sum.quantity ?? 0,
      };
    });

    // Build 7-day sales chart data
    const dailyMap = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(startOfToday.getTime() - i * 86400000);
      const label = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      dailyMap.set(label, 0);
    }
    for (const p of recentPayments) {
      const label = p.createdAt.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      if (dailyMap.has(label)) {
        dailyMap.set(label, (dailyMap.get(label) ?? 0) + Number(p.amount));
      }
    }
    const salesChart = Array.from(dailyMap.entries()).map(([date, revenue]) => ({
      date,
      revenue: Number(revenue.toFixed(2)),
    }));

    return {
      metrics: {
        totalRevenue: Number(totalRevenueAgg._sum.amount ?? 0),
        todayRevenue: Number(todayRevenueAgg._sum.amount ?? 0),
        totalOrders,
        pendingOrders,
        completedOrders,
        availableTables,
        occupiedTables,
        totalCustomers,
        upcomingReservations,
      },
      salesChart,
      recentOrders,
      popularDishes,
    };
  },

  async getSalesReport() {
    const [paymentsByMethod, ordersByStatus] = await Promise.all([
      prisma.payment.groupBy({
        by: ["method"],
        where: { status: PaymentStatus.PAID },
        _sum: { amount: true },
        _count: { id: true },
      }),
      prisma.order.groupBy({
        by: ["status"],
        _count: { id: true },
        _sum: { total: true },
      }),
    ]);

    return {
      paymentsByMethod: paymentsByMethod.map((p) => ({
        method: p.method,
        total: Number(p._sum.amount ?? 0),
        count: p._count.id,
      })),
      ordersByStatus: ordersByStatus.map((o) => ({
        status: o.status,
        count: o._count.id,
        total: Number(o._sum.total ?? 0),
      })),
    };
  },
};
