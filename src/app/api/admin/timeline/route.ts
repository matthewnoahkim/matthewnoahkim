import { NextRequest, NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import {
  buildTimelineMdx,
  deleteTimelineEntry,
  listAllTimelineEntriesAdmin,
  saveTimelineEntry,
} from '@/lib/timeline';
import { fetchRepoCommits } from '@/lib/github';
import { getProject } from '@/lib/content';
import { getGithubRepoForProject } from '@/lib/project-meta';

async function requireAuth() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

export async function GET(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  const projectSlug = new URL(request.url).searchParams.get('project');
  const entryId = new URL(request.url).searchParams.get('id');
  const fetchCommits = new URL(request.url).searchParams.get('commits') === '1';

  if (!projectSlug) {
    return NextResponse.json({ error: 'project required' }, { status: 400 });
  }

  const project = getProject(projectSlug);
  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  if (fetchCommits) {
    const repo = getGithubRepoForProject(project);
    if (!repo) return NextResponse.json({ commits: [] });
    const commits = await fetchRepoCommits(repo, 40);
    return NextResponse.json({ commits, repo });
  }

  const entries = listAllTimelineEntriesAdmin(projectSlug);

  if (entryId) {
    const entry = entries.find((e) => e.id === entryId);
    if (!entry) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ entry });
  }

  return NextResponse.json({ entries, repo: getGithubRepoForProject(project) });
}

export async function POST(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  try {
    const body = await request.json();
    const { projectSlug, id, previousId, entry } = body;

    if (!projectSlug || !id || !entry) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const mdx = buildTimelineMdx({
      title: entry.title,
      date: entry.date,
      description: entry.description,
      commitSha: entry.commitSha,
      commitUrl: entry.commitUrl,
      published: entry.published !== false,
      content: entry.content || '',
    });

    const savedId = saveTimelineEntry(projectSlug, id, mdx, previousId);
    return NextResponse.json({ success: true, id: savedId });
  } catch {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const denied = await requireAuth();
  if (denied) return denied;

  const { searchParams } = new URL(request.url);
  const projectSlug = searchParams.get('project');
  const id = searchParams.get('id');

  if (!projectSlug || !id) {
    return NextResponse.json({ error: 'project and id required' }, { status: 400 });
  }

  if (!deleteTimelineEntry(projectSlug, id)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
