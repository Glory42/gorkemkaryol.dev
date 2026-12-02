import { createFileRoute, notFound } from "@tanstack/react-router";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
import { notFoundHead } from "@/lib/page-head";

export const Route = createFileRoute("/$")({
  beforeLoad: () => {
    throw notFound();
  },
  head: ({ match }) => notFoundHead(match.pathname),
  notFoundComponent: () => <NotFoundPage />,
});
