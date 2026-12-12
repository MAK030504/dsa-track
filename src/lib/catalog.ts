import catalog from "@/data/neetcode-150.json";
import githubFolderAliases from "@/data/neetcode-github-aliases.json";
import type { CatalogProblem, Difficulty } from "@/lib/types";
import { pointsForDifficulty } from "@/lib/scoring";

function normalizeSlug(slug: string): string {
  return slug
    .toLowerCase()
    .replace(/_/g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

const folderAliasMap = new Map<string, string>(
  Object.entries(githubFolderAliases).map(([folder, slug]) => [
    normalizeSlug(folder),
    slug,
  ]),
);

const catalogMap = new Map<string, CatalogProblem>();

for (const entry of catalog as CatalogProblem[]) {
  catalogMap.set(entry.slug, entry);
  catalogMap.set(normalizeSlug(entry.slug), entry);
}

export function lookupCatalogSlug(raw: string): CatalogProblem | null {
  const normalized = normalizeSlug(raw);
  const direct = catalogMap.get(normalized);
  if (direct) return direct;
  const aliased = folderAliasMap.get(normalized);
  if (aliased) return catalogMap.get(normalizeSlug(aliased)) ?? null;
  return null;
}

export function resolveProblemFromPath(path: string): {
  slug: string;
  name: string;
  difficulty: Difficulty;
  points: number;
  matched: boolean;
} {
  const segments = path.split("/").filter(Boolean);
  const lowerSegments = segments.map((s) => s.toLowerCase());

  const difficultyFolders = new Set(["easy", "medium", "hard"]);
  let folderDifficulty: Difficulty | null = null;

  for (const seg of lowerSegments) {
    if (difficultyFolders.has(seg)) {
      folderDifficulty = seg as Difficulty;
    }
  }

  let slugCandidate = "";
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i]!;
    if (/^submission-\d+/i.test(seg) && i > 0) {
      const parent = normalizeSlug(segments[i - 1]!);
      if (parent.length >= 3) {
        slugCandidate = parent;
        break;
      }
    }
    const base = seg.replace(/^submission-\d+/i, "").replace(/\.[a-z0-9]+$/i, "");
    if (!base || base.toLowerCase() === "readme.md") continue;
    const normalized = normalizeSlug(base);
    if (normalized.length >= 3) {
      slugCandidate = normalized;
      break;
    }
  }

  if (!slugCandidate) {
    for (const seg of segments) {
      const normalized = normalizeSlug(seg);
      const hit = lookupCatalogSlug(normalized);
      if (hit) {
        slugCandidate = hit.slug;
        break;
      }
    }
  }

  if (!slugCandidate) {
    return {
      slug: "unknown",
      name: "Unknown problem",
      difficulty: "unknown",
      points: 0,
      matched: false,
    };
  }

  const catalogHit = lookupCatalogSlug(slugCandidate);
  if (catalogHit) {
    const difficulty = catalogHit.difficulty;
    return {
      slug: catalogHit.slug,
      name: catalogHit.name,
      difficulty,
      points: pointsForDifficulty(difficulty),
      matched: true,
    };
  }

  const difficulty = folderDifficulty ?? "unknown";
  return {
    slug: slugCandidate,
    name: titleFromSlug(slugCandidate),
    difficulty,
    points: difficulty === "unknown" ? 0 : pointsForDifficulty(difficulty),
    matched: false,
  };
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function allCatalogProblems(): CatalogProblem[] {
  const seen = new Set<string>();
  const out: CatalogProblem[] = [];
  for (const entry of catalog as CatalogProblem[]) {
    if (seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    out.push(entry);
  }
  return out;
}