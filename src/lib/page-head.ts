import { absoluteUrl, SITE_NAME } from "@/lib/site";

export type PageMetaTag =
  { title: string } | { name: string; content: string } | { property: string; content: string };

export interface PageHead {
  meta: PageMetaTag[];
  links: Array<{ rel: string; href: string }>;
}

export function pageHead(
  name: string,
  description: string,
  path: string,
  options: { noindex?: boolean } = {},
): PageHead {
  const title = name ? `${name} | ${SITE_NAME}` : SITE_NAME;
  const url = absoluteUrl(path);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(options.noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function notFoundHead(pathname: string): PageHead {
  return pageHead(
    "404",
    "Nothing lives at this address. Play a round, or head back to the rest of the site.",
    pathname,
    { noindex: true },
  );
}
