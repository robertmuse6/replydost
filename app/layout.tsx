import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { PHProvider } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReplyDost — Free Instagram DM Automation for Creators",
  description:
    "Auto-reply to every Instagram comment with a personalized DM. Built by a creator, for creators. Free to use.",
  openGraph: {
    title: "ReplyDost — Free Instagram DM Automation",
    description: "Auto-reply to Instagram comments with personalized DMs. Free forever.",
    url: "https://ai-transformations.org/replydost",
    siteName: "ReplyDost",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <PHProvider>
          <body className="antialiased">{children}</body>
        </PHProvider>
      </html>
    </ClerkProvider>
  );
}
