import { fetchManaged, fetchManagedPayload } from "@/lib/managed-api";

/** Payment history is customer-scoped on the server. */
export function getCustomerPayments() {
  return fetchManaged("/payments/mine");
}

export function getCustomerPaymentsPayload() {
  return fetchManagedPayload("/payments/mine");
}

export function getAdminPayments() {
  return fetchManaged("/payments/admin");
}

export function getAdminPaymentsPayload() {
  return fetchManagedPayload("/payments/admin");
}
