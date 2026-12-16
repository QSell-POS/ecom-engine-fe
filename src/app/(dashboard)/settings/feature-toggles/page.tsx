import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { FeatureTogglesForm } from "@/components/settings/FeatureTogglesForm";
import { denyUnless } from "@/lib/api/rbac/access";
import { getFeatureToggles } from "@/lib/api/feature-toggle/service";

export const metadata: Metadata = { title: "Feature toggles" };

export default async function FeatureTogglesPage() {
  const denied = await denyUnless("feature_toggles:view");
  if (denied) return denied;

  const toggles = await getFeatureToggles().catch(() => []);

  return (
    <>
      <PageHeader
        title="Feature toggles"
        description="Advanced features are opt-in. Turn on only what your team needs — anything left off stays out of the way."
      />
      <FeatureTogglesForm toggles={toggles} />
    </>
  );
}
