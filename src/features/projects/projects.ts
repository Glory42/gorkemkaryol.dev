import type { RuntimeEnv } from "@/lib/env";
import {
  fail,
  ok,
  publicResult,
  type ServiceError,
  type ServiceResult,
} from "@/server/common/http";
import type { SourceCtx } from "@/server/common/source";
import {
  getGithubProjects,
  META_TOPICS,
  type GithubContributionCalendar,
  type GithubProject,
} from "@/server/github/github";
import { getRepoReadmeData } from "@/server/github/repo-readme";
import { readmeHeadings, type ReadmeHeading } from "@/features/projects/readme-toc";
import { renderMarkdownToHTML } from "@/server/markdown/markdown";
import { PROJECT_IMAGE_SIZES } from "@/features/projects/content/image-sizes";
import {
  findManualProject,
  manualProjects,
  type ManualProject,
} from "@/features/projects/manual-projects";

export interface ProjectCard {
  name: string;
  kind: "github" | "manual";
  description: string;
  live: string | null;
  code: string | null;
  language: string | null;
  tags: string[];
  stars: number;
}

export interface ProjectCatalog {
  featured: ProjectCard[];
  showcase: ProjectCard[];
  contributed: ProjectCard[];
  contributions: GithubContributionCalendar | null;
  githubError: ServiceError | null;
  slugs: string[];
}

function tagsFor(topics: string[], language: string | null): string[] {
  const seen = new Set(language ? [language.toLowerCase()] : []);
  return topics.filter((topic) => {
    const key = topic.toLowerCase();
    if (META_TOPICS.includes(topic) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function githubCard(repo: GithubProject): ProjectCard {
  const language = repo.primaryLanguage?.name ?? null;
  return {
    name: repo.name,
    kind: "github",
    description: repo.description,
    live: repo.homepageUrl || null,
    code: repo.url,
    language,
    tags: tagsFor(repo.topics, language),
    stars: repo.stargazerCount,
  };
}

function manualCard(project: ManualProject): ProjectCard {
  return {
    name: project.name,
    kind: "manual",
    description: project.description,
    live: project.live,
    code: null,
    language: project.language,
    tags: tagsFor(project.tags, project.language),
    stars: 0,
  };
}

function catalog(
  lists: Pick<
    ProjectCatalog,
    "featured" | "showcase" | "contributed" | "contributions" | "githubError"
  >,
): ProjectCatalog {
  const all = [...lists.featured, ...lists.showcase, ...lists.contributed];
  return { ...lists, slugs: [...new Set(all.map((card) => card.name))] };
}

export async function getProjectCatalog(
  env: RuntimeEnv,
  ctx: SourceCtx,
): Promise<ServiceResult<ProjectCatalog>> {
  const manualCards = manualProjects.map(manualCard);
  const github = publicResult(await getGithubProjects(env, ctx));

  if (!github.ok) {
    return ok(
      catalog({
        featured: [],
        showcase: [],
        contributed: manualCards,
        contributions: null,
        githubError: github.error,
      }),
    );
  }

  return ok(
    catalog({
      featured: github.data.featured.map(githubCard),
      showcase: github.data.showcase.map(githubCard),
      contributed: [...manualCards, ...github.data.contributed.map(githubCard)],
      contributions: github.data.contributions,
      githubError: null,
    }),
  );
}

export interface ProjectReadme {
  kind: "github" | "manual";
  title: string;
  url: string;
  html: string;
  headings: ReadmeHeading[];
  hadError: boolean;
}

export async function getProjectReadme(
  env: RuntimeEnv,
  ctx: SourceCtx,
  slug: string,
): Promise<ServiceResult<ProjectReadme>> {
  const manual = findManualProject(slug);
  if (manual) {
    const { html, hadError } = renderMarkdownToHTML(manual.readme, {
      imageSize: (src) => PROJECT_IMAGE_SIZES[src],
    });
    return ok({
      kind: "manual",
      title: manual.name,
      url: manual.live,
      html,
      headings: readmeHeadings(html),
      hadError,
    });
  }

  const result = await getRepoReadmeData(env, ctx, slug);
  if (!result.ok) return result;
  if (result.data.readme === null) {
    return fail({
      code: "NOT_FOUND",
      message: `No project or README found for "${slug}"`,
      retryable: false,
    });
  }

  const { html, hadError } = renderMarkdownToHTML(result.data.readme, {
    owner: result.data.owner,
    repo: result.data.repo,
    branch: result.data.defaultBranch,
    repoUrl: result.data.repoUrl,
  });

  return ok({
    kind: "github",
    title: result.data.repo,
    url: result.data.repoUrl,
    html,
    headings: readmeHeadings(html),
    hadError,
  });
}
