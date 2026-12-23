import Link from "next/link";
import { Card } from "@/components/sectionhub/ui";
import { getActivityLogs } from "@/lib/sectionhub/activity/service";
import { getPaginationItems } from "@/lib/sectionhub/shared/pagination";

function asValue(value) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function toResourceId(id) {
  return `#RES-${String(id).replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}`;
}

function toneClass(index) {
  if (index % 3 === 0) return "bg-[var(--success)]";
  if (index % 3 === 1) return "bg-[var(--color-info)]";
  return "bg-[var(--warning)]";
}

export default async function ActivityPage({ searchParams }) {
  const params = await searchParams;
  const userFilter = asValue(params.user).toLowerCase();
  const typeFilter = asValue(params.type).toLowerCase();
  const requestedPage = Number(asValue(params.page));
  const pageSize = 10;
  const logs = await getActivityLogs();

  const filteredLogs = logs.filter((log) => {
    const actor = String(log.actor).toLowerCase();
    const action = String(log.action).toLowerCase();
    const entityType = String(log.entityType).toLowerCase();
    const byUser = !userFilter || actor.includes(userFilter);
    const byType = !typeFilter || action.includes(typeFilter) || entityType.includes(typeFilter);
    return byUser && byType;
  });
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const currentPage = Math.min(
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    totalPages,
  );
  const startIndex = (currentPage - 1) * pageSize;
  const pageLogs = filteredLogs.slice(startIndex, startIndex + pageSize);
  const pageParams = new URLSearchParams();
  if (userFilter) pageParams.set("user", userFilter);
  if (typeFilter) pageParams.set("type", typeFilter);
  const pageHref = (page) => {
    const nextParams = new URLSearchParams(pageParams);
    nextParams.set("page", String(page));
    return `/activity?${nextParams.toString()}`;
  };
  const exportHref = `/api/activity/export${pageParams.size ? `?${pageParams.toString()}` : ""}`;
  const paginationItems = getPaginationItems(currentPage, totalPages);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="text-[14px] text-[var(--text-secondary)]">System Activity Log</div>
        <h1 className="text-[20px] font-semibold text-[var(--text-primary)]">
          System Events
        </h1>
        <p className="text-[14px] text-[var(--text-secondary)]">
          Audit trail for administrative actions and system updates.
        </p>
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <form className="grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center">
          <input
            name="user"
            defaultValue={asValue(params.user)}
            placeholder="Filter by user"
            className="sectionhub-input min-w-[180px]"
          />
          <input
            name="type"
            defaultValue={asValue(params.type)}
            placeholder="Action type"
            className="sectionhub-input min-w-[180px]"
          />
          <button
            type="submit"
            className="inline-flex min-h-9 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-white px-4 text-[12px] font-semibold text-[var(--text-primary)]"
          >
            Filter
          </button>
          <a
            href="/activity"
            className="inline-flex min-h-9 items-center justify-center rounded-[10px] border border-[var(--border-default)] bg-white px-4 text-[12px] font-semibold text-[var(--text-primary)]"
          >
            Reset
          </a>
        </form>
        <a
          href={exportHref}
          className="inline-flex min-h-9 items-center justify-center rounded-[10px] bg-[var(--color-primary)] px-4 text-[12px] font-semibold text-white lg:self-auto"
        >
          Export CSV
        </a>
      </div>

      <div className="sectionhub-mobile-list lg:hidden">
        {pageLogs.map((log, index) => (
          <Card key={log.id} className="p-4">
            <div className="flex items-start gap-3">
              <div className={`mt-1 h-3 w-3 rounded-full ${toneClass(index)}`} />
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-semibold text-[var(--text-primary)]">
                  {log.actor}
                </div>
                <div className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  {String(log.action).charAt(0).toUpperCase()}
                  {String(log.action).slice(1)} {log.target}
                </div>
              </div>
            </div>

            <div className="sectionhub-data-card mt-4">
              <div className="sectionhub-data-card-row">
                <span>Resource</span>
                <strong className="font-mono-ui">{toResourceId(log.id)}</strong>
              </div>
              <div className="sectionhub-data-card-row">
                <span>IP Address</span>
                <strong className="font-mono-ui">Not captured</strong>
              </div>
              <div className="sectionhub-data-card-row">
                <span>Timestamp</span>
                <strong className="text-right">{log.createdAt}</strong>
              </div>
            </div>
          </Card>
        ))}
        {!filteredLogs.length ? (
          <Card className="p-6 text-[13px] text-[var(--text-secondary)]">
            No activity entries match the selected filters.
          </Card>
        ) : null}
      </div>

      <div className="flex items-center justify-between text-[12px] text-[var(--text-secondary)] lg:hidden">
        <span>
          Showing{" "}
          {filteredLogs.length
            ? `${startIndex + 1}-${startIndex + pageLogs.length}`
            : "0"}{" "}
          of {filteredLogs.length} entries
        </span>
        <nav aria-label="Activity pagination" className="flex items-center gap-1">
          <Link
            href={pageHref(Math.max(1, currentPage - 1))}
            aria-label="Previous page"
            aria-disabled={currentPage === 1}
            tabIndex={currentPage === 1 ? -1 : undefined}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-white ${currentPage === 1 ? "pointer-events-none opacity-50" : ""}`}
          >
            &lt;
          </Link>
          <span aria-current="page" className="px-2">
            {currentPage} / {totalPages}
          </span>
          <Link
            href={pageHref(Math.min(totalPages, currentPage + 1))}
            aria-label="Next page"
            aria-disabled={currentPage === totalPages}
            tabIndex={currentPage === totalPages ? -1 : undefined}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-white ${currentPage === totalPages ? "pointer-events-none opacity-50" : ""}`}
          >
            &gt;
          </Link>
        </nav>
      </div>

      <Card className="hidden overflow-hidden p-0 lg:block">
        <div className="sectionhub-table-scroll">
          <table className="min-w-full table-fixed text-left">
            <thead className="border-b border-[var(--border-default)] bg-[var(--background-page)]">
              <tr className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
                <th className="w-[24%] px-4 py-3">User</th>
                <th className="w-[26%] px-4 py-3">Action</th>
                <th className="w-[16%] px-4 py-3">Resource ID</th>
                <th className="w-[16%] px-4 py-3">IP Address</th>
                <th className="w-[18%] px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {pageLogs.map((log, index) => (
                <tr
                  key={log.id}
                  className="border-b border-[var(--border-default)] text-[12px] last:border-b-0 hover:bg-[var(--surface-soft)]/35"
                >
                  <td className="px-4 py-3.5 align-top">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[var(--surface-soft)]" />
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[var(--text-primary)]">{log.actor}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          Role not recorded
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top text-[var(--text-primary)]">
                    <div className="flex gap-2">
                      <span className={`mt-1.5 inline-flex h-2.5 w-2.5 rounded-full ${toneClass(index)}`} />
                      <span className="line-clamp-2">
                        {String(log.action).charAt(0).toUpperCase()}
                        {String(log.action).slice(1)} {log.target}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <span className="rounded-full bg-[var(--surface-soft)] px-2 py-0.5 font-mono-ui text-[10px] font-semibold text-[var(--text-secondary)]">
                      {toResourceId(log.id)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top font-mono-ui text-[12px] text-[var(--text-secondary)]">
                    Not captured
                  </td>
                  <td className="px-4 py-3.5 align-top text-[12px] text-[var(--text-secondary)]">
                    {log.createdAt}
                  </td>
                </tr>
              ))}
              {!filteredLogs.length ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-[13px] text-[var(--text-secondary)]"
                  >
                    No activity entries match the selected filters.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border-default)] px-4 py-3 text-[12px] text-[var(--text-secondary)]">
          <span>
            Showing{" "}
            {filteredLogs.length
              ? `${startIndex + 1}-${startIndex + pageLogs.length}`
              : "0"}{" "}
            of {filteredLogs.length} entries
          </span>
          <nav aria-label="Activity pagination" className="flex items-center gap-1">
            <Link
              href={pageHref(Math.max(1, currentPage - 1))}
              aria-label="Previous page"
              aria-disabled={currentPage === 1}
              tabIndex={currentPage === 1 ? -1 : undefined}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-white text-[var(--text-secondary)] ${currentPage === 1 ? "pointer-events-none opacity-50" : ""}`}
            >
              &lt;
            </Link>
            {paginationItems.map((item, index) =>
              item === null ? (
                <span key={`ellipsis-${index}`} className="px-1">
                  ...
                </span>
              ) : (
                <Link
                  key={item}
                  href={pageHref(item)}
                  aria-current={item === currentPage ? "page" : undefined}
                  className={`inline-flex h-8 min-w-8 items-center justify-center rounded-[8px] px-2 ${item === currentPage ? "bg-[var(--color-primary)] text-white" : "border border-[var(--border-default)] bg-white text-[var(--text-primary)]"}`}
                >
                  {item}
                </Link>
              ),
            )}
            <Link
              href={pageHref(Math.min(totalPages, currentPage + 1))}
              aria-label="Next page"
              aria-disabled={currentPage === totalPages}
              tabIndex={currentPage === totalPages ? -1 : undefined}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-default)] bg-white text-[var(--text-secondary)] ${currentPage === totalPages ? "pointer-events-none opacity-50" : ""}`}
            >
              &gt;
            </Link>
          </nav>
        </div>
      </Card>
    </div>
  );
}
