export interface RepoRef {
  owner: string;
  name: string;
}

export const EXTERNAL_REPOS: RepoRef[] = [
  { owner: "WasteWise-Project", name: "WasteWise" },
  { owner: "gdg-on-campus-halic", name: "gdg-on-campus-halic-web" },
];

export function resolveRepo(slug: string, username: string): RepoRef {
  const wanted = slug.toLowerCase();
  return (
    EXTERNAL_REPOS.find((repo) => repo.name.toLowerCase() === wanted) ?? {
      owner: username,
      name: slug,
    }
  );
}
