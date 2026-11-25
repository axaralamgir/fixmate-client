import NotFoundContent from "@/components/shared/not-found-content";

export default function ServiceNotFound() {
  return (
    <NotFoundContent
      title="Service not available"
      description="This listing is unpublished, unavailable or no longer exists. Browse the approved services instead."
    />
  );
}
