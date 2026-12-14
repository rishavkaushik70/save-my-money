import AmbientBackground from "@/components/dashboard/AmbientBackground";
import Header from "@/components/layout/Header/Header";
import Sidebar from "@/components/layout/Sidebar/Sidebar";
import { SidebarProvider } from "@/components/layout/Sidebar/SidebarContext";
import { SettingsProvider } from "@/components/settings/SettingsProvider";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <SettingsProvider userId={session?.user.id ?? "local-user"}>
      <SidebarProvider>
        <div
          data-dashboard-shell
          className="flex min-h-dvh w-full overflow-x-clip bg-[var(--fintech-canvas)] text-[var(--fintech-fg)]"
        >
          <Sidebar />

          <div className="min-w-0 flex-1 overflow-x-clip">
            <AmbientBackground>
              <Header />
              <main className="min-w-0">{children}</main>
            </AmbientBackground>
          </div>
        </div>
      </SidebarProvider>
    </SettingsProvider>
  );
}
