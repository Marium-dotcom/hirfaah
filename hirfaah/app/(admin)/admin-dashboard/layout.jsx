import AdminGuard from "@/components/admin/AdminGuard";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminDashboardLayout({ children }) {
  return (
    <AdminGuard>
      <div className="flex min-h-screen bg-bg">
        <AdminSidebar />
        <div className="flex-1">{children}</div>
      </div>
    </AdminGuard>
  );
}
