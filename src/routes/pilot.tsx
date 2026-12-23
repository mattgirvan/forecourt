import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/pilot")({
  beforeLoad: () => {
    throw redirect({ to: "/pricing", statusCode: 301 });
  },
  head: () =>
    pageHead({
      title: "Start a Forecourt pilot on one site | Forecourt",
      description:
        "Check what’s included in an invitation-only Site pilot and how to get started.",
      path: "/pilot",
    }),
  component: () => null,
});
