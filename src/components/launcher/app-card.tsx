"use client";

import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AppId } from "@/lib/api/launcher/types";
import { APP_META } from "@/lib/api/launcher/types";

export function AppCard({
  appId,
  status,
}: {
  appId: AppId;
  status: "active" | "inactive" | "trial";
}) {
  const meta = APP_META[appId];
  const isActive = status === "active" || status === "trial";

  if (!isActive) return null;

  return (
    <Link href={meta.href}>
      <Card className="h-full transition-shadow hover:shadow-md cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <span className="text-3xl">{meta.icon}</span>
            <Badge variant={status === "trial" ? "outline" : "default"}>
              {status === "trial" ? "Trial" : "Active"}
            </Badge>
          </div>
          <CardTitle className="text-lg">{meta.name}</CardTitle>
          <CardDescription>{meta.tagline}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{meta.description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
