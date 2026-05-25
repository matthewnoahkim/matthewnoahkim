'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import TimelineAdmin from './TimelineAdmin';

type ContentType = 'blog' | 'projects';
type AdminSection = ContentType | 'timeline';
type View = 'list' | 'edit';

interface ListItem {
  slug: string;
  title: string;
  description?: string;
  date?: string;
  published?: boolean;
  featured?: boolean;
  category?: string;
}

interface BlogForm {
  slug: string;
  title: string;
  description: string;
  tags: string;
  date: string;
  published: boolean;
  content: string;
}

interface ProjectForm {
  slug: string;
  title: string;
  description: string;
  tags: string;
  featured: boolean;
  category: 'coding' | 'origami';
  demoLink: string;
  githubLink: string;
  content: string;
}

const emptyBlog = (): BlogForm => ({
  slug: '',
  title: '',
  description: '',
  tags: '',
  date: new Date().toISOString().split('T')[0],
  published: true,
  content: '',
});

const emptyProject = (): ProjectForm => ({
  slug: '',
  title: '',
  description: '',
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
  const [section, setSection] = useState<AdminSection>('blog');
  const contentType = section === 'timeline' ? 'projects' : section;
  const [view, setView] = useState<View>('list');
  const [items, setItems] = useState<ListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState<BlogForm>(emptyBlog);
  const [projectForm, setProjectForm] = useState<ProjectForm>(emptyProject);
  const [projectOptions, setProjectOptions] = useState<{ slug: string; title: string }[]>([]);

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

  const loadProjects = useCallback(async () => {
    try {
      const res = await apiFetch('/api/admin/content?type=projects');
      const data = await res.json();
      setProjectOptions(
        (data.items || []).map((p: ListItem) => ({
          slug: p.slug,
          title: p.title || p.slug,
        }))
      );
    } catch {
      /* ignore */
    }
  }, [apiFetch]);

  useEffect(() => {
    if (authed) loadProjects();
  }, [authed, loadProjects]);

  useEffect(() => {
    if (authed && view === 'list' && section !== 'timeline') loadList();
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
          description: fm.description || '',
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
          description: fm.description || '',
          tags: (fm.tags || []).join(', '),
          featured: Boolean(fm.featured),
          category: fm.category === 'origami' ? 'origami' : 'coding',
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
              description: blogForm.description,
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
              description: projectForm.description,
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
        <button
          type="button"
          className={`tab${section === 'timeline' ? ' tab--active' : ''}`}
          onClick={() => {
            setSection('timeline');
            setView('list');
          }}
        >
          Timelines
        </button>
      </div>

      {message && (
        <div className={`admin-msg${message.includes('Failed') ? ' error' : ''}`}>{message}</div>
      )}

      {section === 'timeline' && (
        <TimelineAdmin apiFetch={apiFetch} showMsg={showMsg} projects={projectOptions} />
      )}

      {section !== 'timeline' && view === 'list' && (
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

      {section !== 'timeline' && view === 'edit' && contentType === 'blog' && (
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
          <div className="form-field">
            <label>Description (excerpt)</label>
            <input
              type="text"
              value={blogForm.description}
              onChange={(e) => setBlogForm((f) => ({ ...f, description: e.target.value }))}
            />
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

      {section !== 'timeline' && view === 'edit' && contentType === 'projects' && (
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
          <div className="form-field">
            <label>Description</label>
            <input
              type="text"
              value={projectForm.description}
              onChange={(e) => setProjectForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Category</label>
              <select
                value={projectForm.category}
                onChange={(e) =>
                  setProjectForm((f) => ({
                    ...f,
                    category: e.target.value as 'coding' | 'origami',
                  }))
                }
              >
                <option value="coding">Coding</option>
                <option value="origami">Origami</option>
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
