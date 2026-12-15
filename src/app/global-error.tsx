"use client";

// Shown only if the root layout itself crashes. It replaces the whole page, so it
// brings its own <html>, <body> and inline styles (global CSS is not loaded here).
export default function GlobalError({
    error,
    retry,
}: {
    error: unknown;
    retry: () => void;
}) {
    console.error(error);

    return (
        <html lang="en">
            <body
                style={{
                    margin: 0,
                    minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 12,
                    padding: 24,
                    textAlign: "center",
                    fontFamily: "system-ui, sans-serif",
                    colorScheme: "light dark",
                }}
            >
                <h1 style={{ fontSize: 24, margin: 0 }}>Something went wrong</h1>
                <p style={{ maxWidth: 360, margin: 0, opacity: 0.7 }}>
                    FlowDesk hit an unexpected error. Please try again.
                </p>
                <button
                    onClick={() => retry()}
                    style={{
                        padding: "8px 16px",
                        borderRadius: 10,
                        border: "none",
                        background: "#7c5cf0",
                        color: "#fff",
                        fontSize: 14,
                        cursor: "pointer",
                    }}
                >
                    Try again
                </button>
            </body>
        </html>
    );
}