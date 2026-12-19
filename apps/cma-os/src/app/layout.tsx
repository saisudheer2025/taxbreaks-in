import "./globals.css";

export const metadata = {
  title: "CMA-OS — Cost Audit & Practice Management OS",
  description: "Practice management & cost audit automation for Cost Accountants (India). CRA-1 to CRA-4, CAS validation, reconciliation.",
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
