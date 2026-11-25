import { fetchManaged, fetchManagedPayload } from "@/lib/managed-api";

/** Admin-only user list; Express verifies the role from the token. */
export function getManagedUsers() {
  return fetchManaged("/admin/users");
}

export function getManagedUsersPayload() {
  return fetchManagedPayload("/admin/users");
}
