import { requireAdmin } from "@/lib/auth/server";
import { getActivityLogs } from "@/lib/sectionhub/activity/service";
import { createCsvResponse } from "@/lib/sectionhub/shared/csv";

export async function GET(request) {
  await requireAdmin();

  const params = new URL(request.url).searchParams;
  const userFilter = (params.get("user") ?? "").toLowerCase();
  const typeFilter = (params.get("type") ?? "").toLowerCase();
  const logs = await getActivityLogs();
  const filteredLogs = logs.filter((log) => {
    const actor = String(log.actor).toLowerCase();
    const action = String(log.action).toLowerCase();
    const entityType = String(log.entityType).toLowerCase();

    return (
      (!userFilter || actor.includes(userFilter)) &&
      (!typeFilter ||
        action.includes(typeFilter) ||
        entityType.includes(typeFilter))
    );
  });

  return createCsvResponse("sectionhub-activity.csv", [
    ["User", "Action", "Entity Type", "Target", "Date", "Metadata"],
    ...filteredLogs.map((log) => [
      log.actor,
      log.action,
      log.entityType,
      log.target,
      log.createdAt,
      log.metadata,
    ]),
  ]);
}
