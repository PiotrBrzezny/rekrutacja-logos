import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hangout",
  description: "Plan a hangout and vote on dates",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
