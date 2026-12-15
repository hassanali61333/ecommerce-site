import AdminGuard from "./adminComp/adminGuard";

export const metadata = {
  title: "Buy Sahi | Admin panel",
  description: "Manage orders, products, and users",
};

export default function AdminLayout({ children }) {
  return <AdminGuard>{children}</AdminGuard>;
}
