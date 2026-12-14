import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "../lib/utils";
import { Toaster } from "sonner";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SaveMyMoney - Smart Personal Finance",
    template: "%s | SaveMyMoney",
  },

  description:
    "SaveMyMoney helps you track expenses, manage income, set financial goals, and build better money habits.",

  keywords: [
    "personal finance",
    "expense tracker",
    "money management",
    "budget tracker",
    "financial goals",
    "income tracker",
    "SaveMyMoney",
  ],

  authors: [{ name: "SaveMyMoney" }],

  creator: "SaveMyMoney",

  applicationName: "SaveMyMoney",

  openGraph: {
    title: "SaveMyMoney - Smart Personal Finance",
    description:
      "Track your money, manage expenses, and achieve your financial goals with SaveMyMoney.",
    siteName: "SaveMyMoney",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "SaveMyMoney - Smart Personal Finance",
    description:
      "Track your money, manage expenses, and achieve your financial goals.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        "dark",
        plusJakartaSans.variable,
        jetbrainsMono.variable,
      )}
    >
      <body
        className={cn(
          "min-h-screen bg-background font-sans text-foreground antialiased",
          plusJakartaSans.className,
        )}
      >
        {children}
        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              borderColor: "var(--border)",
            },
          }}
        />
      </body>
    </html>
  );
}
