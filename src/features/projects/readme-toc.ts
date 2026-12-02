export interface ReadmeHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

function decode(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

export function readmeHeadings(html: string): ReadmeHeading[] {
  const headings: ReadmeHeading[] = [];
  const pattern = /<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(html))) {
    const id = /\bid\s*=\s*["']([^"']+)["']/i.exec(match[2])?.[1];
    if (!id) continue;
    const text = decode(match[3]).replace(/\s+/g, " ").trim();
    if (!text) continue;
    headings.push({ id, level: Number(match[1]) as 2 | 3, text });
  }

  return headings;
}

export function activeHeadingId(
  headings: ReadmeHeading[],
  positions: ReadonlyMap<string, number>,
  threshold: number,
  atBottom: boolean,
): string | null {
  if (headings.length === 0) return null;
  if (atBottom) return headings[headings.length - 1].id;

  let current = headings[0].id;
  for (const heading of headings) {
    const top = positions.get(heading.id);
    if (top !== undefined && top <= threshold) current = heading.id;
  }
  return current;
}
