import { redirect } from "next/navigation";

export default function LegacyDirectorDashboardPage() {
  redirect("/dashboard/proprietor");
}
