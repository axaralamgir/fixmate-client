"use client";

import { useEffect } from "react";

import ErrorContent from "@/components/shared/error-content";

export default function DashboardError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorContent
      error={error}
      onRetry={retry}
      title="Your dashboard couldn't load"
      description="Try again to reload your workspace. If the problem continues, return home and sign in again."
    />
  );
}
