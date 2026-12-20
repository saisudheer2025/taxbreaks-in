import { Shell } from "@/components/layout/shell";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Shell
          searchPlaceholder="Search clients, tasks, deadlines…"
          newLabel="Client"
          newHref="/clients/new"
        >
          {children}
        </Shell>
      </body>
    </html>
  );
}
