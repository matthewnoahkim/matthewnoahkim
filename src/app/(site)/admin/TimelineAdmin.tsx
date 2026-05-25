'use client';

import { useCallback, useEffect, useState } from 'react';

interface ProjectOption {
  slug: string;
  title: string;
}

interface TimelineEntry {
  id: string;
  date: string;
  title: string;
  description: string;
  commitSha?: string;
  commitUrl?: string;
  content: string;
  published: boolean;
}

interface GithubCommit {
  sha: string;
  title: string;
  message: string;
  date: string;
  url: string;
}

interface TimelineAdminProps {
  apiFetch: (url: string, options?: RequestInit) => Promise<Response>;
  showMsg: (msg: string) => void;
  projects: ProjectOption[];
}

const emptyEntry = (): TimelineEntry => ({
  id: '',
  date: new Date().toISOString().split('T')[0],
  title: '',
  description: '',
  commitSha: '',
  commitUrl: '',
  content: '',
  published: true,
});

export default function TimelineAdmin({ apiFetch, showMsg, projects }: TimelineAdminProps) {
  const [projectSlug, setProjectSlug] = useState(projects[0]?.slug || '');
  const [entries, setEntries] = useState<TimelineEntry[]>([]);
  const [commits, setCommits] = useState<GithubCommit[]>([]);
  const [view, setView] = useState<'list' | 'edit'>('list');
  const [form, setForm] = useState<TimelineEntry>(emptyEntry());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadTimeline = useCallback(async () => {
    if (!projectSlug) return;
    setLoading(true);
    try {
      const [entriesRes, commitsRes] = await Promise.all([
        apiFetch(`/api/admin/timeline?project=${projectSlug}`),
        apiFetch(`/api/admin/timeline?project=${projectSlug}&commits=1`),
      ]);
      const entriesData = await entriesRes.json();
      const commitsData = await commitsRes.json();
      setEntries(entriesData.entries || []);
      setCommits(commitsData.commits || []);
    } catch {
      showMsg('Failed to load timeline');
    }
    setLoading(false);
  }, [apiFetch, projectSlug, showMsg]);

  useEffect(() => {
    loadTimeline();
  }, [loadTimeline]);

  const saveEntry = async () => {
    if (!form.id || !form.title) {
      showMsg('ID and title required');
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch('/api/admin/timeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectSlug,
          id: form.id,
          previousId: editingId || undefined,
          entry: form,
        }),
      });
      if (res.ok) {
        showMsg('Timeline entry saved');
        setView('list');
        setEditingId(null);
        loadTimeline();
      } else {
        showMsg('Failed to save');
      }
    } catch {
      showMsg('Failed to save');
    }
    setLoading(false);
  };

  const deleteEntry = async (id: string) => {
    if (!confirm(`Delete timeline entry "${id}"?`)) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/admin/timeline?project=${projectSlug}&id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showMsg('Deleted');
        loadTimeline();
      } else {
        showMsg('Failed to delete');
      }
    } catch {
      showMsg('Failed to delete');
    }
    setLoading(false);
  };

  const startFromCommit = (commit: GithubCommit) => {
    setForm({
      id: `${commit.date}-${commit.sha}`,
      date: commit.date,
      title: commit.title,
      description: commit.message.split('\n').slice(1).join(' ').trim() || commit.title,
      commitSha: commit.sha,
      commitUrl: commit.url,
      content: '',
      published: true,
    });
    setEditingId(null);
    setView('edit');
  };

  const documentedShas = new Set(entries.map((e) => e.commitSha?.toLowerCase()).filter(Boolean));
  const undocumentedCommits = commits.filter((c) => !documentedShas.has(c.sha.toLowerCase()));

  return (
    <div>
      <div className="form-field" style={{ maxWidth: '24rem' }}>
        <label>Project</label>
        <select value={projectSlug} onChange={(e) => setProjectSlug(e.target.value)}>
          {projects.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {view === 'list' && (
        <>
          <div className="panel-head" style={{ marginTop: '1em' }}>
            <h3 className="subheading" style={{ margin: 0 }}>
              Timeline entries
            </h3>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setForm(emptyEntry());
                setEditingId(null);
                setView('edit');
              }}
            >
              Add write-up
            </button>
          </div>

          {loading ? (
            <p className="empty-note">Loading…</p>
          ) : entries.length === 0 ? (
            <p className="empty-note">No write-ups yet. Use a GitHub commit below to start one.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Title</th>
                  <th>Commit</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.date}</td>
                    <td>{entry.title}</td>
                    <td>{entry.commitSha || '—'}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => {
                          setForm(entry);
                          setEditingId(entry.id);
                          setView('edit');
                        }}
                      >
                        Edit
                      </button>
                      {' · '}
                      <button
                        type="button"
                        className="btn-link btn-link-danger"
                        onClick={() => deleteEntry(entry.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <h3 className="subheading">Recent GitHub pushes</h3>
          <p className="lede" style={{ fontSize: '0.95em' }}>
            These sync automatically when you push (via webhook). Click &quot;Write about this&quot; to
            add a short blog post for an update.
          </p>
          {undocumentedCommits.length === 0 ? (
            <p className="empty-note">No new undocumented commits, or GitHub API needs GITHUB_TOKEN.</p>
          ) : (
            <ul className="entry-list">
              {undocumentedCommits.map((commit) => (
                <li key={commit.sha}>
                  <strong>{commit.date}</strong> — {commit.title}
                  <br />
                  <button type="button" className="btn-link" onClick={() => startFromCommit(commit)}>
                    Write about this
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {view === 'edit' && (
        <div className="block">
          <div className="panel-head">
            <h3 className="subheading" style={{ margin: 0 }}>
              {editingId ? 'Edit timeline entry' : 'New timeline entry'}
            </h3>
            <button type="button" className="btn btn-plain" onClick={() => setView('list')}>
              ← Back
            </button>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Entry ID (filename)</label>
              <input
                type="text"
                value={form.id}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  }))
                }
              />
            </div>
            <div className="form-field">
              <label>Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-field">
            <label>Title</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>
          <div className="form-field">
            <label>Short summary (shown on timeline)</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Commit SHA (optional)</label>
              <input
                type="text"
                value={form.commitSha}
                onChange={(e) => setForm((f) => ({ ...f, commitSha: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Commit URL (optional)</label>
              <input
                type="url"
                value={form.commitUrl}
                onChange={(e) => setForm((f) => ({ ...f, commitUrl: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-field form-check">
            <label>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
              />
              Published on timeline
            </label>
          </div>
          <div className="form-field">
            <label>Full write-up (Markdown, optional)</label>
            <textarea
              className="content-area"
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>
          <div className="panel-actions">
            <button type="button" className="btn" onClick={saveEntry} disabled={loading}>
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
