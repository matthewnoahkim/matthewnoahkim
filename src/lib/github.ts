export interface GithubCommit {
  sha: string;
  title: string;
  message: string;
  date: string;
  url: string;
  author: string;
}

export function parseGithubRepo(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/github\.com\/([^/]+\/[^/]+?)(?:\.git|\/|$)/i);
  return match ? match[1] : null;
}

export async function fetchRepoCommits(
  repo: string,
  limit = 30
): Promise<GithubCommit[]> {
  const token = process.env.GITHUB_TOKEN;
  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(
    `https://api.github.com/repos/${repo}/commits?per_page=${limit}`,
    { headers, next: { revalidate: 300 } }
  );

  if (!res.ok) {
    console.error(`GitHub API error for ${repo}:`, res.status);
    return [];
  }

  const data = await res.json();
  if (!Array.isArray(data)) return [];

  return data.map((item: Record<string, unknown>) => {
    const commit = item.commit as {
      message?: string;
      author?: { name?: string; date?: string };
    };
    const sha = String(item.sha || '');
    const message = commit.message || '';
    const title = message.split('\n')[0] || 'Update';
    return {
      sha: sha.slice(0, 7),
      title,
      message,
      date: commit.author?.date?.split('T')[0] || '',
      url: `https://github.com/${repo}/commit/${sha}`,
      author: commit.author?.name || 'Unknown',
    };
  });
}
