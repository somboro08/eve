import AppSessionProvider from "./components/SessionProvider";
import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";
import Header from "./components/Header";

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
      <body>
        <AppSessionProvider>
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
                borderRadius: "10px",
                fontSize: "14px",
              },
            }}
          />
        </AppSessionProvider>
      </body>
    </html>
  );
}
