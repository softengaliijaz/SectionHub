import { requireAdmin } from "@/lib/auth/server";
import { getAnalyticsData } from "@/lib/sectionhub/analytics/service";
import { createCsvResponse } from "@/lib/sectionhub/shared/csv";

const RANGE_OPTIONS = new Set([7, 30, 90]);

export async function GET(request) {
  await requireAdmin();

  const requestedRange = Number(
    new URL(request.url).searchParams.get("range") ?? 30,
  );
  const rangeDays = RANGE_OPTIONS.has(requestedRange) ? requestedRange : 30;
  const data = await getAnalyticsData(rangeDays);

  return createCsvResponse("sectionhub-analytics.csv", [
    ["Date", "Revenue", "Installs"],
    ...data.revenueSeries.map((item) => [
      item.date.toISOString().slice(0, 10),
      (item.revenueCents / 100).toFixed(2),
      item.installCount,
    ]),
  ]);
}
