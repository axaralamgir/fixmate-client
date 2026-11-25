"use client";

import { useEffect } from "react";

import ErrorContent from "@/components/shared/error-content";

export default function Error({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorContent error={error} onRetry={retry} />;
}
