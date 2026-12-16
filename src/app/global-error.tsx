"use client";

// Last-resort boundary for errors in the root [locale] layout itself (fonts,
// providers, navbar). It replaces the whole document, so it can't use the
// app's styles or translations and stays bilingual and self-contained.

import { useEffect } from "react";

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "grid",
          placeItems: "center",
          minHeight: "100vh",
          margin: 0,
          textAlign: "center",
          colorScheme: "light dark",
        }}
      >
        <title>Something went wrong</title>
        <main>
          <h1>Something went wrong · Algo salió mal</h1>
          <p>
            Please try again in a moment. · Inténtalo de nuevo en un momento.
          </p>
          <button type="button" onClick={() => retry()}>
            Try again · Reintentar
          </button>
        </main>
      </body>
    </html>
  );
}
