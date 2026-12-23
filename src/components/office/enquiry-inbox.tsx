import { useEffect, useState } from "react";
import { enquiryInbox } from "@/lib/server/enquiry-inbox";
import { labelForRole, labelForTopic } from "@/lib/contact";
import { formatUkDateTime } from "@/lib/uk-date";
import { SITE } from "@/lib/site";

export function EnquiryInbox({ token }: { token: string }) {
  const [pages, setPages] = useState<number[]>([]);
  const [result, setResult] = useState<Awaited<ReturnType<typeof enquiryInbox>> | null | "error">(
    null,
  );
  useEffect(() => {
    let active = true;
    setResult(null);
    void enquiryInbox({ data: { token, before: pages.at(-1) } })
      .then((rows) => {
        if (active) setResult(rows);
      })
      .catch(() => {
        if (active) setResult("error");
      });
    return () => {
      active = false;
    };
  }, [token, pages]);
  return (
    <section className="mt-6 rounded-2xl border border-line p-5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold">Website enquiries</h2>
        <button className="min-h-11 underline" onClick={() => setPages([])}>
          Refresh latest
        </button>
      </div>
      <p className="mb-3 text-muted">
        Saved messages, newest first. Check {SITE.email} for replies and email-only enquiries.
      </p>
      {result === "error" ? (
        <p role="alert">Couldn’t load enquiries. Check the mailbox and retry.</p>
      ) : !result ? (
        <p role="status">Loading enquiries…</p>
      ) : !result.rows.length ? (
        <p>No saved enquiries on this page.</p>
      ) : (
        result.rows.map((row) => (
          <details className="border-t border-line py-3 [overflow-wrap:anywhere]" key={row.id}>
            <summary className="cursor-pointer font-medium">
              {row.dealership} · {labelForTopic(row.topic)}{" "}
              <span className="text-muted font-normal"> · {formatUkDateTime(row.created_at)}</span>
            </summary>
            <p className="mt-3">
              {[
                row.name,
                labelForRole(row.role),
                row.sites && (row.sites === "1" ? "1 site" : row.sites + " sites"),
                row.phone,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="my-3 whitespace-pre-wrap">{row.message}</p>
            <a
              className="underline"
              href={"mailto:" + encodeURIComponent(row.email).replace("%40", "@")}
            >
              Reply to {row.email}
            </a>
          </details>
        ))
      )}
      <div className="flex justify-between">
        {pages.length > 0 && (
          <button className="min-h-11 underline" onClick={() => setPages((p) => p.slice(0, -1))}>
            Newer enquiries
          </button>
        )}
        {result && result !== "error" && result.more && (
          <button
            className="min-h-11 underline"
            onClick={() => setPages((p) => [...p, result.rows[result.rows.length - 1]!.id])}
          >
            Older enquiries
          </button>
        )}
      </div>
    </section>
  );
}
