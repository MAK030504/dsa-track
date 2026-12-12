const GITHUB_API = "https://api.github.com";

export interface GitHubTreeItem {
  path: string;
  type: "blob" | "tree";
  sha: string;
  size?: number;
}

export function parseRepositoryUrl(url: string): {
  owner: string;
  repo: string;
} | null {
  try {
    const parsed = new URL(url);
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0]!, repo: parts[1]!.replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

async function githubFetch(path: string): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "ms-club-giki-dsa-league",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  return fetch(`${GITHUB_API}${path}`, { headers, next: { revalidate: 0 } });
}

export async function verifyPublicRepository(url: string): Promise<{
  ok: boolean;
  error?: string;
  defaultBranch?: string;
}> {
  const parsed = parseRepositoryUrl(url);
  if (!parsed) return { ok: false, error: "Invalid GitHub repository URL." };

  const res = await githubFetch(`/repos/${parsed.owner}/${parsed.repo}`);
  if (res.status === 404) {
    return {
      ok: false,
      error: "Repository not found or not public.",
    };
  }
  if (!res.ok) {
    return { ok: false, error: `GitHub API error (${res.status}).` };
  }
  const data = (await res.json()) as { private?: boolean; default_branch?: string };
  if (data.private) {
    return { ok: false, error: "Repository must be public." };
  }
  return { ok: true, defaultBranch: data.default_branch ?? "main" };
}

export async function listRepositorySolutionPaths(
  url: string,
): Promise<{ paths: string[]; error?: string }> {
  const parsed = parseRepositoryUrl(url);
  if (!parsed) return { paths: [], error: "Invalid repository URL." };

  const verify = await verifyPublicRepository(url);
  if (!verify.ok) return { paths: [], error: verify.error };

  const branch = verify.defaultBranch ?? "main";
  const res = await githubFetch(
    `/repos/${parsed.owner}/${parsed.repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
  );

  if (!res.ok) {
    return { paths: [], error: `Failed to read repository tree (${res.status}).` };
  }

  const data = (await res.json()) as {
    tree?: GitHubTreeItem[];
    truncated?: boolean;
  };

  const solutionExt = /\.(py|js|ts|java|cpp|cs|go|rs|kt|swift|sql)$/i;
  const paths =
    data.tree
      ?.filter(
        (item) =>
          item.type === "blob" &&
          (solutionExt.test(item.path) ||
            /submission-\d+/i.test(item.path) ||
            item.path.toLowerCase().endsWith("metadata.json")),
      )
      .map((item) => item.path) ?? [];

  if (data.truncated) {
    return {
      paths,
      error:
        "Repository tree was truncated by GitHub; some files may be missing from sync.",
    };
  }

  return { paths };
}