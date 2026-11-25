"use client";

import { useEffect } from "react";

import ErrorContent from "@/components/shared/error-content";

export default function PublicError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorContent
      error={error}
      onRetry={retry}
      title="We couldn't load this page"
      description="The content may still be available. Try again, or browse the service directory."
    />
  );
}
