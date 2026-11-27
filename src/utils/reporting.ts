import type { Order, OrderReport } from '../types/book';

export function parseOrderDate(order: Order): Date | null {
  if (order.createdAt) {
    const iso = new Date(order.createdAt);
    if (!Number.isNaN(iso.getTime())) return iso;
  }
  const raw = order.date;
  if (!raw) return null;

  // Handle DD/MM/YYYY or MM/DD/YYYY localized strings safely
  const slashMatch = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(raw.trim());
  if (slashMatch) {
    const first = Number(slashMatch[1]);
    const second = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    if (first > 12) {
      return new Date(year, second - 1, first);
    }
  }

  const parsed = new Date(raw);
  return !Number.isNaN(parsed.getTime()) ? parsed : null;
}

export function dateKey(date: Date): string {
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}

export function monthKey(date: Date): string {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

export function reportOrders(orders: Order[]): OrderReport {
  const now = new Date();
  const today = dateKey(now);
  const month = monthKey(now);

  const daily = orders.filter((o) => {
    const d = parseOrderDate(o);
    return d && dateKey(d) === today;
  });
  const monthly = orders.filter((o) => {
    const d = parseOrderDate(o);
    return d && monthKey(d) === month;
  });

  const dailyRevenue = daily.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const monthlyRevenue = monthly.reduce((sum, o) => sum + Number(o.total || 0), 0);

  const lastSeven = Array.from({ length: 7 }, (_, index) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(now.getDate() - (6 - index));
    const key = dateKey(d);
    const matching = orders.filter((o) => {
      const od = parseOrderDate(o);
      return od && dateKey(od) === key;
    });
    return {
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      revenue: matching.reduce((sum, o) => sum + Number(o.total || 0), 0),
      orders: matching.length,
    };
  });

  const lastSixMonths = Array.from({ length: 6 }, (_, index) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = monthKey(d);
    const matching = orders.filter((o) => {
      const od = parseOrderDate(o);
      return od && monthKey(od) === key;
    });
    return {
      label: d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }),
      revenue: matching.reduce((sum, o) => sum + Number(o.total || 0), 0),
      orders: matching.length,
    };
  });

  return { daily, monthly, dailyRevenue, monthlyRevenue, lastSeven, lastSixMonths };
}
