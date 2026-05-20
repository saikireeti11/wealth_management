import type { Metadata } from "next";
import { AppProviders } from "@/components/providers/AppProviders";
import "../styles/globals.css";
export const metadata: Metadata = {
  title: "Unified Wealth Intelligence",
  description: "Unified portfolio intelligence dashboard",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
