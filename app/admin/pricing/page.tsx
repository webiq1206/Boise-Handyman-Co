"use client";

/**
 * Admin pricing: retired (owner, 29 November 2026: "Absolutely nothing can
 * use the old original estimators"). This screen edited the unit costs of
 * this site's own line-item engine. Nothing prices from that engine any more,
 * so the screen is a short notice that says where pricing lives now.
 */

import { PortalShell } from "@/components/portal/PortalShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminPricingPage() {
  return (
    <PortalShell variant="admin">
      <Card>
        <CardHeader>
          <CardTitle>Pricing has moved</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm leading-6">
          <p>
            This site no longer prices anything with its own estimator. Every price comes from the P5 cost book:
            the instant estimate customers use, and the estimates the team builds.
          </p>
          <p>
            <a className="underline font-medium" href="https://p5homeco.com/scopes" rel="noreferrer">
              Build or review an estimate at p5homeco.com/scopes
            </a>
          </p>
          <p>
            <a className="underline font-medium" href="https://p5homeco.com/admin/pricing" rel="noreferrer">
              Manage cost book rates at p5homeco.com/admin/pricing
            </a>
          </p>
        </CardContent>
      </Card>
    </PortalShell>
  );
}
