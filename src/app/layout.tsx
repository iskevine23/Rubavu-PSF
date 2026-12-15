import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Rubavu JADF Icyerekezo & PSF Portal",
  description:
    "Unified Joint Action Development Forum (JADF) coordination, District Imihigo alignment, and Rubavu Private Sector Federation (PSF) member & contribution reporting platform.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
