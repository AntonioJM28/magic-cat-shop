import bcrypt from "bcryptjs";
import { AuthError, ValidationError } from "../domain/errors";
import type {
  AnalyticsData,
  AnalyticsPeriod,
  AnalyticsSort,
  DashboardData,
} from "../domain/admin-types";
import type { AdminUser } from "../domain/types";
import * as adminRepo from "../repositories/admin.repository";
import { getCurrentAdminId, getSessionManager } from "../http/session";

export async function login(email: string, password: string): Promise<AdminUser> {
  const user = await adminRepo.findActiveByEmailWithPassword(email);
  if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AuthError("Credenciales inválidas");
  }

  await adminRepo.updateLastAccess(user.id);
  const session = await getSessionManager();
  await session.clear();
  await session.update({ encargadoId: user.id });
  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function currentAdmin(): Promise<AdminUser | null> {
  const id = await getCurrentAdminId();
  return id == null ? null : adminRepo.findActiveById(id);
}

export async function requireAdmin(): Promise<AdminUser> {
  const user = await currentAdmin();
  if (!user) throw new AuthError("Se requiere una sesión administrativa activa");
  return user;
}

export async function logout(): Promise<void> {
  const session = await getSessionManager();
  await session.clear();
}

export async function getDashboard(): Promise<DashboardData> {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const nextMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const previousMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));

  const [
    current,
    previous,
    activeProducts,
    criticalStock,
    latestSales,
    topProducts,
    inventoryAlerts,
  ] = await Promise.all([
    adminRepo.getRevenue(monthStart, nextMonthStart),
    adminRepo.getRevenue(previousMonthStart, monthStart),
    adminRepo.countActiveProducts(),
    adminRepo.countCriticalProducts(),
    adminRepo.getLatestSales(),
    adminRepo.getBestSellingProducts(monthStart, nextMonthStart, 5),
    adminRepo.getInventoryAlerts(5),
  ]);

  return {
    summary: {
      currentRevenue: current.revenue,
      previousRevenue: previous.revenue,
      currentSales: current.sales,
      previousSales: previous.sales,
      activeProducts,
      criticalStock,
    },
    latestSales,
    topProducts,
    inventoryAlerts,
  };
}

function parseDate(value: string, field: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError(`La fecha ${field} debe tener formato AAAA-MM-DD`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (date.toISOString().slice(0, 10) !== value) {
    throw new ValidationError(`La fecha ${field} no es válida`);
  }
  return date;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86_400_000);
}

function addMonthsClamped(date: Date, months: number): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + months;
  const day = date.getUTCDate();
  const targetMonth = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(
    Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0),
  ).getUTCDate();
  targetMonth.setUTCDate(Math.min(day, lastDay));
  return targetMonth;
}

function getRange(
  period: AnalyticsPeriod,
  customStart?: string,
  customEnd?: string,
  now = new Date(),
): { start: Date; end: Date; previousStart: Date; days: number; bucket: "day" | "month" } {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  let start: Date;
  let lastDay: Date;

  if (period === "custom") {
    if (!customStart || !customEnd) {
      throw new ValidationError("Selecciona las dos fechas del rango personalizado");
    }
    start = parseDate(customStart, "inicial");
    lastDay = parseDate(customEnd, "final");
    if (start > lastDay) {
      throw new ValidationError("La fecha inicial debe ser anterior a la fecha final");
    }
  } else {
    lastDay = today;
    if (period === "7d") start = addDays(today, -6);
    else if (period === "30d") start = addDays(today, -29);
    else if (period === "6m") start = addMonthsClamped(today, -6);
    else start = addMonthsClamped(today, -12);
  }

  const end = addDays(lastDay, 1);
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  const previousStart = addDays(start, -days);
  const bucket = period === "7d" || period === "30d" || days <= 45 ? "day" : "month";
  return { start, end, previousStart, days, bucket };
}

function dateKey(value: Date, bucket: "day" | "month"): string {
  const day = value.toISOString().slice(0, 10);
  return bucket === "day" ? day : day.slice(0, 7);
}

function bucketDates(start: Date, end: Date, bucket: "day" | "month"): Date[] {
  const dates: Date[] = [];
  if (bucket === "day") {
    for (let date = start; date < end; date = addDays(date, 1)) dates.push(date);
    return dates;
  }
  for (
    let date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
    date < end;
    date = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1))
  ) {
    dates.push(date);
  }
  return dates;
}

export async function getAnalytics(input: {
  period: AnalyticsPeriod;
  start?: string;
  end?: string;
  limit: 5 | 10 | 20;
  sort: AnalyticsSort;
}): Promise<AnalyticsData> {
  const range = getRange(input.period, input.start, input.end);
  const [rawTrends, current, previous, categories, products, inventory] = await Promise.all([
    adminRepo.getTrendBuckets(range.start, range.end, range.previousStart, range.bucket),
    adminRepo.getRevenue(range.start, range.end),
    adminRepo.getRevenue(range.previousStart, range.start),
    adminRepo.getCategoryPerformance(range.start, range.end),
    adminRepo.getProductPerformance(range.start, range.end, input.limit, input.sort),
    adminRepo.getInventorySales(range.start, range.end),
  ]);

  const currentByBucket = new Map<string, { revenue: number; sales: number }>();
  const previousByBucket = new Map<string, { revenue: number; sales: number }>();
  for (const point of rawTrends) {
    const date = new Date(point.date);
    const key = dateKey(date, range.bucket);
    (point.previous ? previousByBucket : currentByBucket).set(key, {
      revenue: point.revenue,
      sales: point.sales,
    });
  }

  const currentDates = bucketDates(range.start, range.end, range.bucket);
  const previousDates = bucketDates(range.previousStart, range.start, range.bucket);
  const trends = currentDates.map((date, index) => {
    const currentPoint = currentByBucket.get(dateKey(date, range.bucket));
    const previousDate = previousDates[index];
    const previousPoint = previousDate
      ? previousByBucket.get(dateKey(previousDate, range.bucket))
      : undefined;
    return {
      label: date.toISOString().slice(0, 10),
      revenue: currentPoint?.revenue ?? 0,
      sales: currentPoint?.sales ?? 0,
      previousRevenue: previousPoint?.revenue ?? 0,
      previousSales: previousPoint?.sales ?? 0,
    };
  });

  const totalCategoryRevenue = categories.reduce((total, category) => total + category.revenue, 0);
  const dailySales = new Map(inventory.map((product) => [product.id, product.units / range.days]));
  const inventoryWithRecommendations = inventory
    .map((product) => {
      const averageDailySales = dailySales.get(product.id) ?? 0;
      const coverageDays = averageDailySales > 0 ? product.stock / averageDailySales : null;
      const criticality: AnalyticsData["inventory"][number]["criticality"] =
        product.stock <= 0 ||
        (product.minimumStock > 0 && product.stock <= Math.floor(product.minimumStock / 2))
          ? "urgent"
          : product.stock <= product.minimumStock
            ? "low"
            : "sufficient";
      const shortage = Math.max(product.minimumStock - product.stock, 0);
      const recommendation =
        criticality === "urgent"
          ? product.stock <= 0
            ? `Reabastecimiento urgente: sin unidades disponibles`
            : `Reabastecimiento urgente: reponer ${Math.max(shortage, 1)} u.`
          : criticality === "low"
            ? shortage > 0
              ? `Reponer ${shortage} u. para alcanzar el mínimo`
              : "Stock en el mínimo establecido"
            : "Stock suficiente";
      return {
        ...product,
        averageDailySales,
        coverageDays,
        recommendation,
        criticality,
      };
    })
    .sort((a, b) => {
      const severity: Record<AnalyticsData["inventory"][number]["criticality"], number> = {
        urgent: 0,
        low: 1,
        sufficient: 2,
      };
      return (
        severity[a.criticality] - severity[b.criticality] ||
        (a.coverageDays ?? Number.POSITIVE_INFINITY) -
          (b.coverageDays ?? Number.POSITIVE_INFINITY) ||
        a.stock - b.stock
      );
    });

  return {
    period: {
      start: range.start.toISOString().slice(0, 10),
      end: addDays(range.end, -1).toISOString().slice(0, 10),
      bucket: range.bucket,
      days: range.days,
    },
    summary: {
      revenue: current.revenue,
      sales: current.sales,
      averageTicket: current.sales ? current.revenue / current.sales : 0,
      previousRevenue: previous.revenue,
      previousSales: previous.sales,
    },
    trends,
    categories: categories.map((category) => ({
      ...category,
      participation: totalCategoryRevenue ? (category.revenue / totalCategoryRevenue) * 100 : 0,
    })),
    products,
    inventory: inventoryWithRecommendations,
  };
}

export function isAnalyticsPeriod(value: string): value is AnalyticsPeriod {
  return ["7d", "30d", "6m", "1y", "custom"].includes(value);
}

export function isAnalyticsSort(value: string): value is AnalyticsSort {
  return value === "units" || value === "revenue";
}
