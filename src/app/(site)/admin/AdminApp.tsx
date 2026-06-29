'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  CATEGORY_LABELS,
  PROJECT_CATEGORIES,
  isProjectCategory,
  type ProjectCategory,
} from '@/lib/project-categories';
type ContentType = 'blog' | 'projects';
type View = 'list' | 'edit';

interface ListItem {
  slug: string;
  title: string;
  date?: string;
  published?: boolean;
  featured?: boolean;
  category?: string;
}

interface BlogForm {
  slug: string;
  title: string;
  tags: string;
  date: string;
  published: boolean;
  content: string;
}

interface ProjectForm {
  slug: string;
  title: string;
  tags: string;
  featured: boolean;
  category: ProjectCategory;
  demoLink: string;
  githubLink: string;
  content: string;
}

const emptyBlog = (): BlogForm => ({
  slug: '',
  title: '',
  tags: '',
  date: new Date().toISOString().split('T')[0],
  published: true,
  content: '',
});

const emptyProject = (): ProjectForm => ({
  slug: '',
  title: '',
  tags: '',
  featured: false,
  category: 'coding',
  demoLink: '',
  githubLink: '',
  content: '',
});

export default function AdminApp() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [message, setMessage] = useState('');
  const [section, setSection] = useState<ContentType>('blog');
  const contentType = section;
  const [view, setView] = useState<View>('list');
  const [items, setItems] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState<BlogForm>(emptyBlog);
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProject);
  const [codingGateEnabled, setCodingGateEnabled] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const showMsg = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const apiFetch = useCallback(
    async (url: string, options?: RequestInit) => {
      const res = await fetch(url, options);
      if (res.status === 401) {
        setAuthed(false);
        throw new Error('Session expired');
      }
      return res;
    },
    []
  );

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/admin/content?type=${contentType}`);
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      showMsg('Failed to load posts');
    }
    setLoading(false);
  }, [apiFetch, contentType]);

  const loadSettings = useCallback(async () => {
    setSettingsLoading(true);
    try {
      const res = await apiFetch('/api/admin/settings');
      const data = await res.json();
      setCodingGateEnabled(data.codingGateEnabled !== false);
    } catch {
      showMsg('Failed to load site settings');
    }
    setSettingsLoading(false);
  }, [apiFetch]);

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/content?type=blog`);
      setAuthed(res.ok);
    } catch {
      setAuthed(false);
    }
    setChecking(false);
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authed) loadSettings();
  }, [authed, loadSettings]);

  useEffect(() => {
    if (authed && view === 'list') loadList();
  }, [authed, view, section, contentType, loadList]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
      setPassword('');
    } else {
      const data = await res.json();
      setLoginError(data.error || 'Login failed');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthed(false);
    setView('list');
  };

  const handleCodingGateToggle = async () => {
    const next = !codingGateEnabled;
    setSettingsLoading(true);
    try {
      const res = await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ codingGateEnabled: next }),
      });
      if (!res.ok) throw new Error('save failed');
      const data = await res.json();
      setCodingGateEnabled(data.codingGateEnabled !== false);
      showMsg(
        data.codingGateEnabled
          ? 'Coding project password protection enabled.'
          : 'Coding project password protection disabled.'
      );
    } catch {
      showMsg('Failed to update site settings');
    }
    setSettingsLoading(false);
  };

  const openNew = () => {
    setEditingSlug(null);
    if (contentType === 'blog') setBlogForm(emptyBlog());
    else setProjectForm(emptyProject());
    setView('edit');
  };

  const openEdit = async (slug: string) => {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/admin/content?type=${contentType}&slug=${slug}`);
      const data = await res.json();
      setEditingSlug(slug);
      if (contentType === 'blog') {
        const fm = data.frontmatter;
        setBlogForm({
          slug: data.slug,
          title: fm.title || '',
          tags: (fm.tags || []).join(', '),
          date: fm.date || new Date().toISOString().split('T')[0],
          published: fm.published !== false,
          content: data.content || '',
        });
      } else {
        const fm = data.frontmatter;
        setProjectForm({
          slug: data.slug,
          title: fm.title || '',
          tags: (fm.tags || []).join(', '),
          featured: Boolean(fm.featured),
          category: isProjectCategory(String(fm.category)) ? fm.category : 'coding',
          demoLink: fm.links?.demo || '',
          githubLink: fm.links?.github || '',
          content: data.content || '',
        });
      }
      setView('edit');
    } catch {
      showMsg('Failed to load post');
    }
    setLoading(false);
  };

  const savePost = async () => {
    const form = contentType === 'blog' ? blogForm : projectForm;
    if (!form.slug.trim() || !form.title.trim()) {
      showMsg('Slug and title are required');
      return;
    }

    setLoading(true);
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const body =
      contentType === 'blog'
        ? {
            type: 'blog',
            slug: blogForm.slug,
            previousSlug: editingSlug || undefined,
            fields: {
              title: blogForm.title,
              tags,
              date: blogForm.date,
              published: blogForm.published,
            },
            content: blogForm.content,
          }
        : {
            type: 'projects',
            slug: projectForm.slug,
            previousSlug: editingSlug || undefined,
            fields: {
              title: projectForm.title,
              tags,
              featured: projectForm.featured,
              category: projectForm.category,
              demoLink: projectForm.demoLink,
              githubLink: projectForm.githubLink,
            },
            content: projectForm.content,
          };

    try {
      const res = await apiFetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        showMsg('Saved');
        setView('list');
        setEditingSlug(null);
        loadList();
      } else {
        showMsg('Failed to save');
      }
    } catch {
      showMsg('Failed to save');
    }
    setLoading(false);
  };

  const deletePost = async (slug: string) => {
    if (!confirm(`Delete "${slug}" permanently?`)) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/admin/content?type=${contentType}&slug=${slug}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showMsg('Deleted');
        if (editingSlug === slug) {
          setView('list');
          setEditingSlug(null);
        }
        loadList();
      } else {
        showMsg('Failed to delete');
      }
    } catch {
      showMsg('Failed to delete');
    }
    setLoading(false);
  };

  const slugFromTitle = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  if (checking) {
    return <p className="lede">Loading…</p>;
  }

  if (!authed) {
    return (
      <div>
        <h2 className="section-bar">Log In</h2>
        <div className="block">
          <form onSubmit={handleLogin}>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {loginError && (
              <p className="admin-msg error" style={{ marginBottom: '1em' }}>
                {loginError}
              </p>
            )}
            <button type="submit" className="btn">
              Log In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="section-bar">Content Admin</h2>
      <p className="lede">
        <Link href="/">View site</Link>
        <span className="heading-sep"> · </span>
        <button type="button" className="btn-link" onClick={handleLogout}>
          Log out
        </button>
      </p>

      <div className="block" style={{ marginBottom: '1.5rem' }}>
        <h3 className="subheading">Site settings</h3>
        <label className="admin-toggle">
          <input
            type="checkbox"
            checked={codingGateEnabled}
            onChange={handleCodingGateToggle}
            disabled={settingsLoading}
          />
          <span>
            Password-protect coding projects
            {!codingGateEnabled && (
              <span className="empty-note" style={{ display: 'block', marginTop: '0.25rem' }}>
                Coding pages are open without the SciOly question.
              </span>
            )}
          </span>
        </label>
      </div>

      <div className="tabs">
        <button
          type="button"
          className={`tab${section === 'blog' ? ' tab--active' : ''}`}
          onClick={() => {
            setSection('blog');
            setView('list');
          }}
        >
          Blog Posts
        </button>
        <button
          type="button"
          className={`tab${section === 'projects' ? ' tab--active' : ''}`}
          onClick={() => {
            setSection('projects');
            setView('list');
          }}
        >
          Projects
        </button>
      </div>

      {message && (
        <div className={`admin-msg${message.includes('Failed') ? ' error' : ''}`}>{message}</div>
      )}

      {view === 'list' && (
        <div className="block">
          <div className="panel-head">
            <h3 className="subheading" style={{ margin: 0 }}>
              {contentType === 'blog' ? 'All Posts' : 'All Projects'}
            </h3>
            <button type="button" className="btn" onClick={openNew}>
              Add New
            </button>
          </div>

          {loading ? (
            <p className="empty-note">Loading…</p>
          ) : items.length === 0 ? (
            <p className="empty-note">No {contentType === 'blog' ? 'posts' : 'projects'} yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Slug</th>
                  {contentType === 'blog' && <th>Date</th>}
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.slug}>
                    <td>{item.title}</td>
                    <td>
                      <code>{item.slug}</code>
                    </td>
                    {contentType === 'blog' && <td>{item.date || '—'}</td>}
                    <td>
                      {contentType === 'blog' ? (
                        item.published ? (
                          <span className="badge">Published</span>
                        ) : (
                          <span className="badge badge-draft">Draft</span>
                        )
                      ) : (
                        <span className="badge">{item.category}</span>
                      )}
                    </td>
                    <td>
                      <button type="button" className="btn-link" onClick={() => openEdit(item.slug)}>
                        Edit
                      </button>
                      {' · '}
                      <button
                        type="button"
                        className="btn-link btn-link-danger"
                        onClick={() => deletePost(item.slug)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {view === 'edit' && contentType === 'blog' && (
        <div className="block">
          <div className="panel-head">
            <h3 className="subheading" style={{ margin: 0 }}>
              {editingSlug ? 'Edit Post' : 'New Post'}
            </h3>
            <button type="button" className="btn btn-plain" onClick={() => setView('list')}>
              ← Back to list
            </button>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Title</label>
              <input
                type="text"
                value={blogForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setBlogForm((f) => ({
                    ...f,
                    title,
                    slug: editingSlug ? f.slug : slugFromTitle(title),
                  }));
                }}
              />
            </div>
            <div className="form-field">
              <label>Slug (URL)</label>
              <input
                type="text"
                value={blogForm.slug}
                onChange={(e) =>
                  setBlogForm((f) => ({
                    ...f,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  }))
                }
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Date</label>
              <input
                type="date"
                value={blogForm.date}
                onChange={(e) => setBlogForm((f) => ({ ...f, date: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>Tags (comma-separated)</label>
              <input
                type="text"
                value={blogForm.tags}
                onChange={(e) => setBlogForm((f) => ({ ...f, tags: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-field form-check">
            <label>
              <input
                type="checkbox"
                checked={blogForm.published}
                onChange={(e) => setBlogForm((f) => ({ ...f, published: e.target.checked }))}
              />
              Published (visible on site)
            </label>
          </div>
          <div className="form-field">
            <label>Content (Markdown)</label>
            <textarea
              className="content-area"
              value={blogForm.content}
              onChange={(e) => setBlogForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>

          <div className="panel-actions">
            <button type="button" className="btn" onClick={savePost} disabled={loading}>
              {loading ? 'Saving…' : 'Save'}
            </button>
            {editingSlug && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => deletePost(editingSlug)}
                disabled={loading}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}

      {view === 'edit' && contentType === 'projects' && (
        <div className="block">
          <div className="panel-head">
            <h3 className="subheading" style={{ margin: 0 }}>
              {editingSlug ? 'Edit Project' : 'New Project'}
            </h3>
            <button type="button" className="btn btn-plain" onClick={() => setView('list')}>
              ← Back to list
            </button>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label>Title</label>
              <input
                type="text"
                value={projectForm.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setProjectForm((f) => ({
                    ...f,
                    title,
                    slug: editingSlug ? f.slug : slugFromTitle(title),
                  }));
                }}
              />
            </div>
            <div className="form-field">
              <label>Slug (URL)</label>
              <input
                type="text"
                value={projectForm.slug}
                onChange={(e) =>
                  setProjectForm((f) => ({
                    ...f,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  }))
                }
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Category</label>
              <select
                value={projectForm.category}
                onChange={(e) =>
                  setProjectForm((f) => ({
                    ...f,
                    category: e.target.value as ProjectCategory,
                  }))
                }
              >
                {PROJECT_CATEGORIES.filter((c) => c !== 'origami').map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Tags (comma-separated)</label>
              <input
                type="text"
                value={projectForm.tags}
                onChange={(e) => setProjectForm((f) => ({ ...f, tags: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Demo URL</label>
              <input
                type="url"
                value={projectForm.demoLink}
                onChange={(e) => setProjectForm((f) => ({ ...f, demoLink: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label>GitHub URL</label>
              <input
                type="url"
                value={projectForm.githubLink}
                onChange={(e) => setProjectForm((f) => ({ ...f, githubLink: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-field form-check">
            <label>
              <input
                type="checkbox"
                checked={projectForm.featured}
                onChange={(e) => setProjectForm((f) => ({ ...f, featured: e.target.checked }))}
              />
              Featured on homepage
            </label>
          </div>
          <div className="form-field">
            <label>Content (Markdown)</label>
            <textarea
              className="content-area"
              value={projectForm.content}
              onChange={(e) => setProjectForm((f) => ({ ...f, content: e.target.value }))}
            />
          </div>

          <div className="panel-actions">
            <button type="button" className="btn" onClick={savePost} disabled={loading}>
              {loading ? 'Saving…' : 'Save'}
            </button>
            {editingSlug && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => deletePost(editingSlug)}
                disabled={loading}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
