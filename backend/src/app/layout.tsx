import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DineSmart API Backend",
  description: "DineSmart Restaurant Management System REST API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
