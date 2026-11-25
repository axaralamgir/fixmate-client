"use client";

import "./globals.css";

import { useEffect } from "react";

import ErrorContent from "@/components/shared/error-content";

export default function GlobalError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ErrorContent
          error={error}
          onRetry={retry}
          title="FixMate couldn't start"
          description="The page did not load. Try again, or return to the homepage."
        />
      </body>
    </html>
  );
}
