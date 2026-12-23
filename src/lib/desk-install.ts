// Shared verbatim by the Office checklist and the server-generated handoff.
// The customer's pinned release, not the local template mirror, is authoritative.
export const deskInstallStep =
  "Check the dealership ID and migration list in .forecourt-release.json. Use PROVISION.md and supabase/migrations in the generated desk release. Apply every numbered desk migration in order, including 0010_photo_status.sql and 0011_body_fuel.sql. Stop if any are missing or fail. Enable pg_net, follow supabase/desk-link-setup.sql in Forecourt and load staff from tenant.json.";

export const deskPreviewCheck =
  "Before Preview, check staff and customer access using test accounts. Change photo status, body and fuel on a test vehicle and confirm all three survive a reload. Remove test changes.";
