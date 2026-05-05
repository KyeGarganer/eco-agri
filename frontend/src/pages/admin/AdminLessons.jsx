// src/pages/admin/AdminLessons.jsx
// Admin page to view, create, edit, and delete lessons.
// Uses a modal form for create/edit operations.

import { useState, useEffect } from 'react';
import { lessonsAPI } from '../../services/api';
import Layout from '../../components/common/Layout';
import toast from 'react-hot-toast';

// ── Lesson Form Modal ─────────────────────────────────────────────────────────
const LessonModal = ({ lesson, onClose, onSaved }) => {
  const isEditing = !!lesson;
  const [form, setForm] = useState({
    title: lesson?.title || '',
    description: lesson?.description || '',
    content: lesson?.content || '',
    image_url: lesson?.image_url || '',
    category: lesson?.category || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEditing) {
        await lessonsAPI.update(lesson.id, form);
        toast.success('Lesson updated!');
      } else {
        await lessonsAPI.create(form);
        toast.success('Lesson created!');
      }
      onSaved();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save lesson.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEditing ? '✏️ Edit Lesson' : '➕ Add New Lesson'}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-control" placeholder="e.g. Introduction to Composting" value={form.title} onChange={set('title')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input className="form-control" placeholder="e.g. Soil Health, Water, Crops" value={form.category} onChange={set('category')} />
            </div>
            <div className="form-group">
              <label className="form-label">Short Description</label>
              <input className="form-control" placeholder="Brief summary shown on the card" value={form.description} onChange={set('description')} />
            </div>
            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input className="form-control" placeholder="https://..." value={form.image_url} onChange={set('image_url')} />
            </div>
            <div className="form-group">
              <label className="form-label">Lesson Content *</label>
              <textarea className="form-control" rows={8} placeholder="Write the lesson content here. Use blank lines to separate paragraphs." value={form.content} onChange={set('content')} required />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Lesson'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
const AdminLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | lesson object (edit)

  const fetchLessons = async () => {
    try {
      const res = await lessonsAPI.getAll();
      setLessons(res.data);
    } catch { toast.error('Failed to load lessons.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLessons(); }, []);

  const handleDelete = async (lesson) => {
    if (!window.confirm(`Delete lesson "${lesson.title}"? This will also remove its quizzes.`)) return;
    try {
      await lessonsAPI.delete(lesson.id);
      toast.success('Lesson deleted.');
      fetchLessons();
    } catch { toast.error('Failed to delete lesson.'); }
  };

  const handleSaved = () => {
    setModal(null);
    fetchLessons();
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="section-title">📚 Manage Lessons</h1>
          <p className="section-subtitle">Create and manage course lessons</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ Add Lesson</button>
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : lessons.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📚</div>
          <p>No lessons yet. Click "Add Lesson" to create your first one!</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Title</th><th>Category</th><th>Created</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {lessons.map((lesson, i) => (
                <tr key={lesson.id}>
                  <td style={{ color: 'var(--gray-400)', fontWeight: 700 }}>{i + 1}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{lesson.title}</div>
                    {lesson.description && <div style={{ fontSize: '0.82rem', color: 'var(--gray-600)' }}>{lesson.description}</div>}
                  </td>
                  <td>{lesson.category ? <span className="badge badge-green">{lesson.category}</span> : <span style={{ color: 'var(--gray-400)' }}>—</span>}</td>
                  <td style={{ fontSize: '0.87rem', color: 'var(--gray-600)' }}>{new Date(lesson.created_at).toLocaleDateString()}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setModal(lesson)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(lesson)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <LessonModal
          lesson={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </Layout>
  );
};

export default AdminLessons;
