type Tenant = {
  id: number;
  user_id: string;
  status: string;
  archived_at: string | null;
  cancelled_at: string | null;
};
type Payment = {
  tenant_id: number;
  user_id: string;
  status: string;
  amount_pence: number;
  stripe_session_id: string | null;
};

// A preview confirmation can mark a row paid without a Checkout session.
// Do not use that shortcut to create or update a real customer's repository.
export function requireBuildPayment(tenant: Tenant, payments: Payment[]) {
  if (!tenant.user_id || tenant.archived_at || tenant.cancelled_at ||
      !["trial", "subscribed", "live"].includes(tenant.status)) {
    throw new Error("Build paused. Check the dealership's account status.");
  }
  const paid = payments.some(order =>
    order.tenant_id === tenant.id && order.user_id === tenant.user_id &&
    order.status === "paid" && order.amount_pence > 0 &&
    order.stripe_session_id?.startsWith("cs_live_")
  );
  if (!paid) throw new Error("Build paused. Confirm a paid live Checkout order for this dealership first.");
}
