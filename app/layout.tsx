import AppSessionProvider from "./components/SessionProvider";
import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import "./globals.css";
import Header from "./components/Header";
import { NeonBackground } from "../components/layout/NeonBackground"; // Import NeonBackground

export const metadata: Metadata = {
  title: "EventFlow Pro",
  description: "The ultimate event management platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={fontVariables}>
        <AppSessionProvider>
          <Header />
          {children}
        </AppSessionProvider>
      </body>
    </html>
  );
}
