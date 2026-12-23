import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/security")({
  beforeLoad: () => {
    throw redirect({ to: "/trust", statusCode: 301 });
  },
  head: () =>
    pageHead({
      title: "Security at Forecourt | Forecourt",
      description:
        "How Forecourt manages sign-in, staff access and dealership data.",
      path: "/security",
    }),
  component: () => null,
});
