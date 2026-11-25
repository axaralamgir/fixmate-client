import ProfileForm from "@/components/dashboard/profile-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireSession } from "@/lib/session";

export const metadata = { title: "Update profile" };
export const instant = false;

export default async function ProfilePage() {
  const session = await requireSession({ redirectTo: "/dashboard/profile" });
  const { id, name, email, image, role, phone, area, bio, createdAt } = session.user;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
          Your account
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold">Update profile</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Keep your contact details and photo current. Email and role are read-only.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm
            user={{ id, name, email, image, role, phone, area, bio, createdAt }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
