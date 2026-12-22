import type { ReactNode } from "react";
export const metadata = { title: "PortfolioOS", description: "Portfolio control plane" };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#0b0f14", color: "#e6edf3" }}>
        <header style={{ padding: "16px 24px", borderBottom: "1px solid #223" }}>
          <strong>PortfolioOS</strong> <span style={{ opacity: 0.6 }}>— kmkirk83 control plane</span> <a href="/sales" style={{ marginLeft: 20, color: "#79c0ff" }}>Sales Engine</a>
        </header>
        <main style={{ padding: 24 }}>{children}</main>
      </body>
    </html>
  );
}
