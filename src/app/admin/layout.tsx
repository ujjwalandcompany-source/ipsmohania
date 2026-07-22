// IPS Mohania - Admin Layout
// Separate layout for all /admin/* routes with sidebar and auth guard

import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { AdminTopBar } from "@/components/layout/AdminTopBar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Double-check: middleware handles this, but belt-and-suspenders
  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        username={session.user.username}
        role={session.user.role}
      />
      <div className="admin-main">
        <AdminTopBar username={session.user.username} />
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}
