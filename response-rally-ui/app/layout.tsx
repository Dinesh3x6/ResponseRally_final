import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ResponseRally - AI Benchmarking Suite",
  description: "Compare responses from multiple AI providers side-by-side for evaluation, selection, and benchmarking.",
  keywords: ["AI", "LLM", "benchmarking", "GPT-4", "Claude", "Gemini", "comparison"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <ToastProvider>
          <div className="min-h-screen bg-background bg-pattern">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
