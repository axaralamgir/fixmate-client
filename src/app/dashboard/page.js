import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";

export const instant = false;

export default async function DashboardIndex() {
  const session = await requireSession();
  redirect(`/dashboard/${session.user.role}`);
}
