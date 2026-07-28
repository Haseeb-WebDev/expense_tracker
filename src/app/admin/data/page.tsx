import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUsers } from "@/lib/data";
import { AdminDataTools } from "@/components/admin-data-tools";

export default async function AdminDataPage() {
  const session = await getSession();

  if (!session || session.role !== "admin") {
    redirect("/dashboard");
  }

  const users = await getUsers();

  return <AdminDataTools users={users} />;
}
