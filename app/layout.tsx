import AppSessionProvider from "./components/SessionProvider";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Header from "./components/Header";
import GlobalNavigationLoader from "./components/GlobalNavigationLoader";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["600", "700", "800"],
  display: "swap",
});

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
    <html lang="fr" className={`${body.variable} ${heading.variable}`}>
      <body>
        <AppSessionProvider>
          <GlobalNavigationLoader />
          <Header />
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "var(--color-background-primary)",
                color: "var(--color-text-primary)",
                border: "0.5px solid var(--color-border-tertiary)",
                borderRadius: "var(--border-radius-md)",
                boxShadow: "var(--shadow-md)",
                fontSize: "16px",
              },
            }}
          />
        </AppSessionProvider>
      </body>
    </html>
  );
}
