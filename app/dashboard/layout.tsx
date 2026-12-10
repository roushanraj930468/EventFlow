
import DashboardSidebar from "./dashboard-sidebar";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F7F6F0] lg:flex">
      <DashboardSidebar />

      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}
