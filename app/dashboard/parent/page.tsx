import { redirect } from "next/navigation";

export default function LegacyParentDashboardPage() {
  redirect("/dashboard/student");
}
