import { PortalShell } from "@/components/portal/PortalShell";
import { TakeoffMovedNotice } from "./notice";

export default function RetiredTakeoffPage() {
  return (
    <PortalShell variant="admin" title="Takeoff">
      <TakeoffMovedNotice />
    </PortalShell>
  );
}
