'use client';

import { useState, useEffect } from 'react';

const CORRECT_PASSWORD = '1Charizard$';

interface PostMeta {
  slug: string;
  title: string;
  description?: string;
  published?: boolean;
  featured?: boolean;
  date?: string;
}

interface Draft {
  id: string;
  type: 'blog' | 'project';
  slug: string;
  title: string;
  description: string;
  tags: string;
  date: string;
  published: boolean;
  demoLink: string;
  githubLink: string;
  featured: boolean;
  content: string;
  savedAt: string;
}

export default function DevPortal() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'blog' | 'project'>('blog');
  const [view, setView] = useState<'editor' | 'list' | 'drafts'>('list');
  const [existingPosts, setExistingPosts] = useState<PostMeta[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    slug: '',
    title: '',
    description: '',
    tags: '',
    date: new Date().toISOString().split('T')[0],
    published: true,
    demoLink: '',
    githubLink: '',
    featured: false,
    content: '',
  });

  useEffect(() => {
    const session = sessionStorage.getItem('dev_auth');
    if (session === 'true') {
      setAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadPosts();
      loadDrafts();
    }
  }, [authenticated, activeTab]);

  const loadPosts = async () => {
    try {
      const type = activeTab === 'blog' ? 'blog' : 'projects';
      const res = await fetch(`/api/dev/posts?type=${type}`);
      const data = await res.json();
      setExistingPosts(data.posts || []);
    } catch (e) {
      console.error('Failed to load posts');
    }
  };

  const loadDrafts = () => {
    const saved = localStorage.getItem('dev_drafts');
    if (saved) {
      const all: Draft[] = JSON.parse(saved);
      setDrafts(all.filter(d => d.type === activeTab));
    }
  };

  const saveDrafts = (newDrafts: Draft[]) => {
    const saved = localStorage.getItem('dev_drafts');
    const all: Draft[] = saved ? JSON.parse(saved) : [];
    const otherType = all.filter(d => d.type !== activeTab);
    localStorage.setItem('dev_drafts', JSON.stringify([...otherType, ...newDrafts]));
    setDrafts(newDrafts);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === CORRECT_PASSWORD) {
      setAuthenticated(true);
      sessionStorage.setItem('dev_auth', 'true');
      setError('');
    } else {
      setError('Incorrect password');
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    sessionStorage.removeItem('dev_auth');
  };

  const resetForm = () => {
    setFormData({
      slug: '',
      title: '',
      description: '',
      tags: '',
      date: new Date().toISOString().split('T')[0],
      published: true,
      demoLink: '',
      githubLink: '',
      featured: false,
      content: '',
    });
    setEditingSlug(null);
  };

  const generateMDX = () => {
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    
    let frontmatter = '---\n';
    frontmatter += `title: "${formData.title}"\n`;
    frontmatter += `description: "${formData.description}"\n`;
    frontmatter += `tags: [${tagsArray.map(t => `"${t}"`).join(', ')}]\n`;

    if (activeTab === 'blog') {
      frontmatter += `date: "${formData.date}"\n`;
      frontmatter += `published: ${formData.published}\n`;
    } else {
      if (formData.demoLink || formData.githubLink) {
        frontmatter += 'links:\n';
        if (formData.demoLink) frontmatter += `  demo: "${formData.demoLink}"\n`;
        if (formData.githubLink) frontmatter += `  github: "${formData.githubLink}"\n`;
      }
      frontmatter += `featured: ${formData.featured}\n`;
    }

    frontmatter += '---\n\n';
    return frontmatter + formData.content;
  };

  const saveAsDraft = () => {
    const draft: Draft = {
      id: editingSlug || `draft_${Date.now()}`,
      type: activeTab,
      ...formData,
      savedAt: new Date().toISOString(),
    };

    const existing = drafts.filter(d => d.id !== draft.id);
    saveDrafts([draft, ...existing]);
    showMessage('Draft saved');
  };

  const loadDraft = (draft: Draft) => {
    setFormData({
      slug: draft.slug,
      title: draft.title,
      description: draft.description,
      tags: draft.tags,
      date: draft.date,
      published: draft.published,
      demoLink: draft.demoLink,
      githubLink: draft.githubLink,
      featured: draft.featured,
      content: draft.content,
    });
    setEditingSlug(draft.id);
    setView('editor');
  };

  const deleteDraft = (id: string) => {
    if (confirm('Delete this draft?')) {
      saveDrafts(drafts.filter(d => d.id !== id));
      showMessage('Draft deleted');
    }
  };

  const loadPost = async (slug: string) => {
    setLoading(true);
    try {
      const type = activeTab === 'blog' ? 'blog' : 'projects';
      const res = await fetch(`/api/dev/posts?type=${type}&slug=${slug}`);
      const data = await res.json();
      
      if (data.frontmatter) {
        setFormData({
          slug: data.slug,
          title: data.frontmatter.title || '',
          description: data.frontmatter.description || '',
          tags: (data.frontmatter.tags || []).join(', '),
          date: data.frontmatter.date || new Date().toISOString().split('T')[0],
          published: data.frontmatter.published !== false,
          demoLink: data.frontmatter.links?.demo || '',
          githubLink: data.frontmatter.links?.github || '',
          featured: data.frontmatter.featured || false,
          content: data.content || '',
        });
        setEditingSlug(slug);
        setView('editor');
      }
    } catch (e) {
      showMessage('Failed to load post');
    }
    setLoading(false);
  };

  const publishPost = async () => {
    if (!formData.slug) {
      showMessage('Slug is required');
      return;
    }

    setLoading(true);
    try {
      const type = activeTab === 'blog' ? 'blog' : 'projects';
      const mdxContent = generateMDX();
      
      const res = await fetch('/api/dev/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, slug: formData.slug, content: mdxContent }),
      });

      if (res.ok) {
        // Remove from drafts if it was a draft
        if (editingSlug) {
          saveDrafts(drafts.filter(d => d.id !== editingSlug));
        }
        showMessage('Published successfully!');
        loadPosts();
        resetForm();
        setView('list');
      } else {
        showMessage('Failed to publish');
      }
    } catch (e) {
      showMessage('Failed to publish');
    }
    setLoading(false);
  };

  const deletePost = async (slug: string) => {
    if (!confirm(`Delete "${slug}"? This cannot be undone.`)) return;

    setLoading(true);
    try {
      const type = activeTab === 'blog' ? 'blog' : 'projects';
      const res = await fetch(`/api/dev/posts?type=${type}&slug=${slug}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        showMessage('Deleted');
        loadPosts();
        if (editingSlug === slug) {
          resetForm();
          setView('list');
        }
      } else {
        showMessage('Failed to delete');
      }
    } catch (e) {
      showMessage('Failed to delete');
    }
    setLoading(false);
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  // Simple markdown to HTML converter
  const renderMarkdown = (text: string): string => {
    if (!text) return '';

    // Parse tables first (before escaping)
    const parseTable = (tableText: string): string => {
      const lines = tableText.trim().split('\n');
      if (lines.length < 2) return tableText;

      const rows: string[][] = [];
      let hasHeader = false;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line.startsWith('|')) continue;

        // Check if this is the separator line
        if (/^\|[\s\-:]+\|/.test(line) && line.includes('-')) {
          hasHeader = rows.length > 0;
          continue;
        }

        const cells = line.split('|').slice(1, -1).map(c => c.trim());
        if (cells.length > 0) {
          rows.push(cells);
        }
      }

      if (rows.length === 0) return tableText;

      let html = '<table style="border-collapse:collapse;margin:15px 0;width:100%;">';
      
      rows.forEach((row, i) => {
        const isHeader = hasHeader && i === 0;
        const tag = isHeader ? 'th' : 'td';
        const style = isHeader 
          ? 'border:1px solid #ddd;padding:10px;background:#f5f5f5;text-align:left;font-weight:bold;'
          : 'border:1px solid #ddd;padding:10px;';
        
        html += '<tr>';
        row.forEach(cell => {
          html += `<${tag} style="${style}">${cell}</${tag}>`;
        });
        html += '</tr>';
      });

      html += '</table>';
      return html;
    };

    // Find and replace tables
    let html = text.replace(/((?:^\|.+\|$\n?)+)/gm, (match) => {
      return parseTable(match);
    });
    
    html = html
      // Escape HTML (but not our table tags)
      .replace(/&/g, '&amp;')
      .replace(/<(?!\/?(?:table|tr|th|td)[^>]*>)/g, '&lt;')
      .replace(/(?<!<\/?(?:table|tr|th|td)[^>]*)>/g, '&gt;')
      // Code blocks (must come before other patterns)
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre style="background:#f5f5f5;padding:12px;overflow-x:auto;border-radius:4px;"><code>$2</code></pre>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code style="background:#f5f5f5;padding:2px 6px;border-radius:3px;">$1</code>')
      // Headers
      .replace(/^#### (.+)$/gm, '<h4 style="margin:20px 0 10px;">$1</h4>')
      .replace(/^### (.+)$/gm, '<h3 style="margin:20px 0 10px;">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 style="margin:24px 0 12px;font-size:1.3em;">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 style="margin:24px 0 12px;font-size:1.5em;">$1</h1>')
      // Bold and italic
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/___(.+?)___/g, '<strong><em>$1</em></strong>')
      .replace(/__(.+?)__/g, '<strong>$1</strong>')
      .replace(/_(.+?)_/g, '<em>$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#0066cc;">$1</a>')
      // Images
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" style="max-width:100%;"/>')
      // Horizontal rule
      .replace(/^---$/gm, '<hr style="margin:20px 0;border:none;border-top:1px solid #ddd;"/>')
      // Unordered lists
      .replace(/^[\*\-] (.+)$/gm, '<li>$1</li>')
      // Ordered lists
      .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
      // Blockquotes
      .replace(/^&gt; (.+)$/gm, '<blockquote style="margin:10px 0;padding-left:15px;border-left:3px solid #ddd;color:#666;">$1</blockquote>')
      // Paragraphs (double newlines)
      .replace(/\n\n/g, '</p><p style="margin:12px 0;">')
      // Single newlines to <br>
      .replace(/\n/g, '<br/>');

    // Wrap consecutive <li> in <ul>
    html = html.replace(/(<li>.*?<\/li>)(\s*<br\/>)*(<li>)/g, '$1$3');
    html = html.replace(/(<li>.*?<\/li>)+/g, '<ul style="margin:10px 0;padding-left:25px;">$&</ul>');

    return `<div style="line-height:1.6;"><p style="margin:12px 0;">${html}</p></div>`;
  };

  if (!authenticated) {
    return (
      <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px' }}>
        <h2 style={{ marginBottom: '20px' }}>Dev Portal</h2>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            style={{ width: '100%', padding: '10px', marginBottom: '10px', border: '1px solid #ccc', fontSize: '16px' }}
          />
          {error && <p style={{ color: 'red', marginBottom: '10px' }}>{error}</p>}
          <button type="submit" style={{ width: '100%', padding: '10px', background: '#111', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
            Login
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0 }}>Content Manager</h2>
        <button onClick={handleLogout} style={{ padding: '8px 16px', background: 'none', border: '1px solid #ccc', cursor: 'pointer' }}>
          Logout
        </button>
      </div>

      {/* Message */}
      {message && (
        <div style={{ padding: '10px', background: '#d4edda', border: '1px solid #c3e6cb', marginBottom: '20px', borderRadius: '4px' }}>
          {message}
        </div>
      )}

      {/* Type Tabs */}
      <div style={{ marginBottom: '20px', borderBottom: '2px solid #eee' }}>
        <button
          onClick={() => { setActiveTab('blog'); setView('list'); resetForm(); }}
          style={{ padding: '10px 20px', border: 'none', background: activeTab === 'blog' ? '#111' : 'transparent', color: activeTab === 'blog' ? '#fff' : '#111', cursor: 'pointer', marginRight: '5px' }}
        >
          Blog Posts
        </button>
        <button
          onClick={() => { setActiveTab('project'); setView('list'); resetForm(); }}
          style={{ padding: '10px 20px', border: 'none', background: activeTab === 'project' ? '#111' : 'transparent', color: activeTab === 'project' ? '#fff' : '#111', cursor: 'pointer' }}
        >
          Projects
        </button>
      </div>

      {/* View Tabs */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button onClick={() => setView('list')} style={{ padding: '8px 16px', background: view === 'list' ? '#eee' : '#fff', border: '1px solid #ccc', cursor: 'pointer' }}>
          Published ({existingPosts.length})
        </button>
        <button onClick={() => setView('drafts')} style={{ padding: '8px 16px', background: view === 'drafts' ? '#eee' : '#fff', border: '1px solid #ccc', cursor: 'pointer' }}>
          Drafts ({drafts.length})
        </button>
        <button onClick={() => { resetForm(); setView('editor'); }} style={{ padding: '8px 16px', background: view === 'editor' && !editingSlug ? '#eee' : '#fff', border: '1px solid #ccc', cursor: 'pointer' }}>
          + New
        </button>
      </div>

      {/* Published List */}
      {view === 'list' && (
        <div>
          <h3>Published {activeTab === 'blog' ? 'Posts' : 'Projects'}</h3>
          {existingPosts.length === 0 ? (
            <p style={{ color: '#666' }}>No published {activeTab === 'blog' ? 'posts' : 'projects'} yet.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Title</th>
                  <th style={{ padding: '10px' }}>Slug</th>
                  {activeTab === 'blog' && <th style={{ padding: '10px' }}>Date</th>}
                  <th style={{ padding: '10px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {existingPosts.map(post => (
                  <tr key={post.slug} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px' }}>{post.title || post.slug}</td>
                    <td style={{ padding: '10px' }}><code>{post.slug}</code></td>
                    {activeTab === 'blog' && <td style={{ padding: '10px' }}>{(post as any).date || '-'}</td>}
                    <td style={{ padding: '10px' }}>
                      <button onClick={() => loadPost(post.slug)} style={{ marginRight: '5px', padding: '4px 10px', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => deletePost(post.slug)} style={{ padding: '4px 10px', cursor: 'pointer', color: 'red' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Drafts List */}
      {view === 'drafts' && (
        <div>
          <h3>Drafts</h3>
          {drafts.length === 0 ? (
            <p style={{ color: '#666' }}>No drafts saved.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #eee', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Title</th>
                  <th style={{ padding: '10px' }}>Slug</th>
                  <th style={{ padding: '10px' }}>Saved</th>
                  <th style={{ padding: '10px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {drafts.map(draft => (
                  <tr key={draft.id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '10px' }}>{draft.title || '(untitled)'}</td>
                    <td style={{ padding: '10px' }}><code>{draft.slug || '-'}</code></td>
                    <td style={{ padding: '10px' }}>{new Date(draft.savedAt).toLocaleString()}</td>
                    <td style={{ padding: '10px' }}>
                      <button onClick={() => loadDraft(draft)} style={{ marginRight: '5px', padding: '4px 10px', cursor: 'pointer' }}>Edit</button>
                      <button onClick={() => deleteDraft(draft.id)} style={{ padding: '4px 10px', cursor: 'pointer', color: 'red' }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Editor */}
      {view === 'editor' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ margin: 0 }}>{editingSlug ? `Editing: ${editingSlug}` : `New ${activeTab === 'blog' ? 'Post' : 'Project'}`}</h3>
            <button onClick={() => { resetForm(); setView('list'); }} style={{ padding: '6px 12px', cursor: 'pointer' }}>← Back</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Slug *</label>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                  placeholder="my-post-slug"
                  style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tags</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Tag1, Tag2"
                  style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                />
              </div>

              {activeTab === 'blog' && (
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                  />
                </div>
              )}

              {activeTab === 'project' && (
                <>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Demo URL</label>
                    <input
                      type="url"
                      value={formData.demoLink}
                      onChange={(e) => setFormData({ ...formData, demoLink: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                    />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>GitHub URL</label>
                    <input
                      type="url"
                      value={formData.githubLink}
                      onChange={(e) => setFormData({ ...formData, githubLink: e.target.value })}
                      style={{ width: '100%', padding: '8px', border: '1px solid #ccc' }}
                    />
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <label><input type="checkbox" checked={formData.featured} onChange={(e) => setFormData({ ...formData, featured: e.target.checked })} /> Featured on homepage</label>
                  </div>
                </>
              )}

              {activeTab === 'blog' && (
                <div style={{ marginBottom: '15px' }}>
                  <label><input type="checkbox" checked={formData.published} onChange={(e) => setFormData({ ...formData, published: e.target.checked })} /> Published (visible on site)</label>
                </div>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <label style={{ fontWeight: 'bold' }}>Content (Markdown)</label>
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  style={{ padding: '4px 10px', background: showPreview ? '#111' : '#fff', color: showPreview ? '#fff' : '#111', border: '1px solid #ccc', cursor: 'pointer', fontSize: '12px' }}
                >
                  {showPreview ? 'Edit' : 'Preview'}
                </button>
              </div>
              {!showPreview ? (
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write in Markdown...

## Heading

Paragraph text with **bold** and *italic*.

- List item 1
- List item 2

```javascript
const x = 1;
```

[Link text](https://example.com)"
                  style={{ width: '100%', height: '400px', padding: '10px', border: '1px solid #ccc', fontFamily: 'monospace', fontSize: '14px', resize: 'vertical' }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '400px',
                    padding: '15px',
                    border: '1px solid #ccc',
                    overflow: 'auto',
                    background: '#fafafa',
                  }}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(formData.content) }}
                />
              )}
            </div>
          </div>

          {/* Full Preview */}
          {formData.content && (
            <div style={{ marginTop: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>
                <h4 style={{ margin: 0 }}>Full Preview</h4>
              </div>
              <div style={{ padding: '20px', border: '1px solid #ddd', background: '#fff' }}>
                <h1 style={{ marginTop: 0, marginBottom: '10px' }}>{formData.title || '(Untitled)'}</h1>
                {formData.description && <p style={{ color: '#666', marginBottom: '15px' }}>{formData.description}</p>}
                {formData.tags && (
                  <div style={{ marginBottom: '20px' }}>
                    {formData.tags.split(',').map((tag, i) => (
                      <span key={i} style={{ display: 'inline-block', background: '#eee', padding: '2px 8px', marginRight: '5px', fontSize: '12px', borderRadius: '3px' }}>
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
                <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #eee' }} />
                <div dangerouslySetInnerHTML={{ __html: renderMarkdown(formData.content) }} />
              </div>
            </div>
          )}

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button
              onClick={publishPost}
              disabled={loading || !formData.slug || !formData.title}
              style={{ padding: '12px 24px', background: '#111', color: '#fff', border: 'none', cursor: 'pointer', opacity: loading ? 0.5 : 1 }}
            >
              {loading ? 'Saving...' : 'Publish'}
            </button>
            <button
              onClick={saveAsDraft}
              style={{ padding: '12px 24px', background: '#fff', color: '#111', border: '1px solid #ccc', cursor: 'pointer' }}
            >
              Save Draft
            </button>
            {editingSlug && existingPosts.find(p => p.slug === editingSlug) && (
              <button
                onClick={() => deletePost(editingSlug)}
                style={{ padding: '12px 24px', background: '#fff', color: 'red', border: '1px solid red', cursor: 'pointer' }}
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
