"use client";

import { AppPage } from "@/components/app/AppPage";
import { SettingsPanel } from "@/components/app/SettingsPanel";

export default function SettingsPage() {
  return (
    <AppPage
      eyebrow="Manage"
      title="Settings"
      description="Models, chunking and storage. Everything stays on your machine — no accounts, no telemetry."
    >
      <SettingsPanel embedded />
    </AppPage>
  );
}
