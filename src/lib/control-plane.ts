// Keep all clients, including the funnel writer, on the same control plane.
const defaultUrl = "https://hxodmtmrnpxzkfwhrsjg.supabase.co";
export const SUPABASE_URL =
  (import.meta.env?.VITE_SUPABASE_URL as string | undefined)?.trim() || defaultUrl;

export const usesForecourtDatabase =
  new URL(SUPABASE_URL).hostname === new URL(defaultUrl).hostname;

export const SUPABASE_ANON =
  (import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  (import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (SUPABASE_URL === defaultUrl
    ? "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4b2RtdG1ybnB4emtmd2hyc2pnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk1NTQzODMsImV4cCI6MjEwNTEzMDM4M30.eJumLs7-b58H7Ft5-RzpymhZjhHThQNWEMRZB9hgbpc"
    : "");
