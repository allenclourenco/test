import { prisma } from "@/lib/prisma";

export interface DateRange {
  from: Date;
  to: Date;
}

/** Last 30 days as the default range */
export function defaultDateRange(): DateRange {
  const to = new Date();
  to.setHours(23, 59, 59, 999);
  const from = new Date(to);
  from.setDate(from.getDate() - 29);
  from.setHours(0, 0, 0, 0);
  return { from, to };
}

/**
 * Parse a date range from URL search params (from=yyyy-MM-dd, to=yyyy-MM-dd).
 * Falls back to defaultDateRange() if params are absent or invalid.
 */
export function parseDateRange(searchParams: {
  from?: string;
  to?: string;
}): DateRange {
  try {
    if (searchParams.from && searchParams.to) {
      const from = new Date(searchParams.from + "T00:00:00");
      const to = new Date(searchParams.to + "T23:59:59.999");
      if (!isNaN(from.getTime()) && !isNaN(to.getTime()) && from <= to) {
        return { from, to };
      }
    }
  } catch {
    // fall through
  }
  return defaultDateRange();
}

/** Previous period of equal length for MoM comparison */
export function previousPeriod(range: DateRange): DateRange {
  const length = range.to.getTime() - range.from.getTime();
  const to = new Date(range.from.getTime() - 1);
  const from = new Date(to.getTime() - length);
  return { from, to };
}

export interface AdsKPIs {
  spend: number;
  roas: number;
  impressions: number;
  reach: number;
  clicks: number;
  ctr: number;
  cpc: number;
  conversions: number;
}

export interface AdsFunnel {
  impressions: number;
  clicks: number;
  landingPageViews: number;
  productViews: number;
  addToCart: number;
  checkoutInitiated: number;
  paymentInfoAdded: number;
  purchases: number;
}

export interface EcommerceKPIs {
  revenue: number;
  ordersCount: number;
  avgOrderValue: number;
  newCustomers: number;
  returningCustomers: number;
  repurchaseRate: number;
  firstPurchaseRate: number;
  sessions: number;
}

export interface EcommerceFunnel {
  sessions: number;
  productViews: number;
  addToCart: number;
  checkoutInitiated: number;
  purchases: number;
}

function toNum(val: bigint | null | undefined): number {
  if (val == null) return 0;
  return Number(val);
}

function toFloat(val: unknown): number {
  if (val == null) return 0;
  return parseFloat(String(val)) || 0;
}

export async function getAdsMetrics(
  accountId: string,
  range: DateRange
): Promise<{ kpis: AdsKPIs; funnel: AdsFunnel; hasData: boolean }> {
  const agg = await prisma.adCampaignMetric.aggregate({
    where: {
      accountId,
      date: { gte: range.from, lte: range.to },
    },
    _sum: {
      spend: true,
      impressions: true,
      reach: true,
      clicks: true,
      conversions: true,
      conversionValue: true,
      landingPageViews: true,
      productViews: true,
      addToCart: true,
      checkoutInitiated: true,
      paymentInfoAdded: true,
      purchases: true,
    },
  });

  const spend = toFloat(agg._sum.spend);
  const impressions = toNum(agg._sum.impressions);
  const reach = toNum(agg._sum.reach);
  const clicks = toNum(agg._sum.clicks);
  const conversions = toNum(agg._sum.conversions);
  const conversionValue = toFloat(agg._sum.conversionValue);

  const roas = spend > 0 ? conversionValue / spend : 0;
  const ctr = impressions > 0 ? clicks / impressions : 0;
  const cpc = clicks > 0 ? spend / clicks : 0;

  return {
    hasData: impressions > 0 || spend > 0,
    kpis: { spend, roas, impressions, reach, clicks, ctr, cpc, conversions },
    funnel: {
      impressions,
      clicks,
      landingPageViews: toNum(agg._sum.landingPageViews),
      productViews: toNum(agg._sum.productViews),
      addToCart: toNum(agg._sum.addToCart),
      checkoutInitiated: toNum(agg._sum.checkoutInitiated),
      paymentInfoAdded: toNum(agg._sum.paymentInfoAdded),
      purchases: toNum(agg._sum.purchases),
    },
  };
}

export async function getEcommerceMetrics(
  accountId: string,
  range: DateRange
): Promise<{ kpis: EcommerceKPIs; funnel: EcommerceFunnel; hasData: boolean }> {
  const agg = await prisma.ecommerceMetric.aggregate({
    where: {
      accountId,
      date: { gte: range.from, lte: range.to },
      granularity: "day",
    },
    _sum: {
      sessions: true,
      productViews: true,
      addToCart: true,
      checkoutInitiated: true,
      purchases: true,
      revenue: true,
      ordersCount: true,
      newCustomers: true,
      returningCustomers: true,
    },
  });

  const revenue = toFloat(agg._sum.revenue);
  const ordersCount = toNum(agg._sum.ordersCount);
  const sessions = toNum(agg._sum.sessions);
  const newCustomers = toNum(agg._sum.newCustomers);
  const returningCustomers = toNum(agg._sum.returningCustomers);
  const totalCustomers = newCustomers + returningCustomers;

  const avgOrderValue = ordersCount > 0 ? revenue / ordersCount : 0;
  const repurchaseRate = totalCustomers > 0 ? returningCustomers / totalCustomers : 0;
  const firstPurchaseRate = totalCustomers > 0 ? newCustomers / totalCustomers : 0;

  return {
    hasData: sessions > 0 || revenue > 0,
    kpis: {
      revenue,
      ordersCount,
      avgOrderValue,
      newCustomers,
      returningCustomers,
      repurchaseRate,
      firstPurchaseRate,
      sessions,
    },
    funnel: {
      sessions,
      productViews: toNum(agg._sum.productViews),
      addToCart: toNum(agg._sum.addToCart),
      checkoutInitiated: toNum(agg._sum.checkoutInitiated),
      purchases: toNum(agg._sum.purchases),
    },
  };
}

export async function getOverviewKPIs(
  accountId: string,
  range: DateRange,
  prevRange: DateRange
) {
  const [current, previous] = await Promise.all([
    prisma.adCampaignMetric.aggregate({
      where: { accountId, date: { gte: range.from, lte: range.to } },
      _sum: { spend: true, impressions: true, clicks: true, conversionValue: true },
    }),
    prisma.adCampaignMetric.aggregate({
      where: { accountId, date: { gte: prevRange.from, lte: prevRange.to } },
      _sum: { spend: true, impressions: true, clicks: true, conversionValue: true },
    }),
  ]);

  const spend = toFloat(current._sum.spend);
  const prevSpend = toFloat(previous._sum.spend);
  const conversionValue = toFloat(current._sum.conversionValue);
  const roas = spend > 0 ? conversionValue / spend : 0;
  const prevConversionValue = toFloat(previous._sum.conversionValue);
  const prevRoas = prevSpend > 0 ? prevConversionValue / prevSpend : 0;
  const clicks = toNum(current._sum.clicks);
  const prevClicks = toNum(previous._sum.clicks);
  const impressions = toNum(current._sum.impressions);
  const prevImpressions = toNum(previous._sum.impressions);

  return { spend, prevSpend, roas, prevRoas, clicks, prevClicks, impressions, prevImpressions };
}
