"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/lib/constants";
import { updateProfile, uploadProfileImage } from "@/lib/profile-api";
import { normalizeProfileValues, validateProfileForm } from "@/lib/profile-validation";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const initialsFor = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "FM";

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="text-xs font-medium text-destructive">
      {message}
    </p>
  );
}

export default function ProfileForm({ user }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: user.name ?? "",
    phone: user.phone ?? "",
    area: user.area ?? "",
    bio: user.bio ?? "",
    image: user.image ?? "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const previewRef = useRef(null);

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const clearPreview = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }
    setPreviewUrl("");
  };

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Choose a JPEG, PNG, WebP or GIF image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("Choose an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    clearPreview();
    previewRef.current = URL.createObjectURL(file);
    setPreviewUrl(previewRef.current);
    setImageFile(file);
    setErrors((current) => ({ ...current, image: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const values = normalizeProfileValues(form);
    const nextErrors = validateProfileForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Check the highlighted fields and try again.");
      return;
    }

    setSaving(true);
    try {
      let image = values.image;
      if (imageFile) {
        const uploaded = await uploadProfileImage(imageFile);
        image = uploaded?.displayUrl || uploaded?.url || "";
        const uploadError = validateProfileForm({ ...values, image }).image;
        if (uploadError) {
          throw new Error("The uploaded image did not return a valid URL.");
        }
      }

      const updated = await updateProfile({ ...values, image });
      const nextValues = normalizeProfileValues({
        name: updated?.name ?? values.name,
        phone: updated?.phone ?? values.phone,
        area: updated?.area ?? values.area,
        bio: updated?.bio ?? values.bio,
        image: updated?.image ?? image,
      });
      setForm(nextValues);
      setImageFile(null);
      clearPreview();

      // Keep Better Auth's client cache in sync before the server layout re-renders.
      if (typeof authClient.getSession === "function") {
        try {
          await authClient.getSession();
        } catch {
          // A failed session refresh should not undo a successful profile save.
        }
      }
      router.refresh();
      toast.success("Profile updated.");
    } catch (saveError) {
      toast.error(saveError.message || "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc = previewUrl || form.image;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <Avatar size="lg" className="size-16">
          {avatarSrc ? <AvatarImage src={avatarSrc} alt="Profile preview" /> : null}
          <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
            {initialsFor(form.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 space-y-2">
          <Label htmlFor="profile-image" className="flex items-center gap-2">
            <Camera className="size-4 text-primary" aria-hidden="true" />
            Profile photo
          </Label>
          <Input
            id="profile-image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            disabled={saving}
            className="h-auto py-1.5"
          />
          <p className="text-xs text-muted-foreground">JPEG, PNG, WebP or GIF up to 5 MB.</p>
          <FieldError id="profile-image-error" message={errors.image} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Full name</Label>
          <Input
            id="profile-name"
            value={form.name}
            onChange={update("name")}
            maxLength={80}
            disabled={saving}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "profile-name-error" : undefined}
          />
          <FieldError id="profile-name-error" message={errors.name} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-email">Email address</Label>
          <Input id="profile-email" value={user.email ?? ""} disabled readOnly />
          <p className="text-xs text-muted-foreground">Email cannot be changed here.</p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-phone">Phone</Label>
          <Input
            id="profile-phone"
            value={form.phone}
            onChange={update("phone")}
            maxLength={30}
            placeholder="+880 1700 000 000"
            disabled={saving}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? "profile-phone-error" : undefined}
          />
          <FieldError id="profile-phone-error" message={errors.phone} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-area">Service area</Label>
          <Input
            id="profile-area"
            value={form.area}
            onChange={update("area")}
            maxLength={120}
            placeholder="Dhaka, Bangladesh"
            disabled={saving}
            aria-invalid={errors.area ? true : undefined}
            aria-describedby={errors.area ? "profile-area-error" : undefined}
          />
          <FieldError id="profile-area-error" message={errors.area} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="profile-bio">Bio</Label>
          <Textarea
            id="profile-bio"
            value={form.bio}
            onChange={update("bio")}
            maxLength={500}
            placeholder="Tell customers about your experience and specialties."
            disabled={saving}
            aria-invalid={errors.bio ? true : undefined}
            aria-describedby={errors.bio ? "profile-bio-error" : undefined}
          />
          <p className="text-xs text-muted-foreground">{form.bio.length}/500 characters</p>
          <FieldError id="profile-bio-error" message={errors.bio} />
        </div>

        <div className="space-y-1.5">
          <Label>Account type</Label>
          <div>
            <Badge variant="secondary">{ROLE_LABELS[user.role] || user.role}</Badge>
          </div>
          <p className="text-xs text-muted-foreground">Roles are managed by an administrator.</p>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="h-10">
          {saving ? <Loader2 className="animate-spin" /> : null}
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
