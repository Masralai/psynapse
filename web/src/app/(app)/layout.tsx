import { notFound } from "next/navigation";
import { AppSidebar } from "@/components/app/AppSidebar";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  notFound();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
