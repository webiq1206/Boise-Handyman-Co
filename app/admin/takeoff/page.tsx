import { PortalShell } from "@/components/portal/PortalShell";

/**
 * Notice only (Jared, 4 December 2026, QA t2153u section 7).
 * Retired on 29 November 2026 (owner: "Absolutely nothing can use the old
 * original estimators"). This address used to open this site's takeoff.
 * Takeoff now lives in the P5 admin. This page does not run a tool and
 * does not hold takeoff data.
 */
export function TakeoffMovedNotice() {
  return (
    <div className="max-w-xl space-y-3">
      <h1 className="text-xl">Takeoff has moved</h1>
      <p className="text-sm text-muted-foreground">
        Takeoff has moved to the P5 admin. This page does not run a takeoff tool and does not hold takeoff data.
      </p>
      <a
        className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm"
        href="https://p5homeco.com/admin"
        target="_blank"
        rel="noreferrer"
      >
        Open the P5 admin
      </a>
    </div>
  );
}

export default function RetiredTakeoffPage() {
  return (
    <PortalShell variant="admin" title="Takeoff">
      <TakeoffMovedNotice />
    </PortalShell>
  );
}
