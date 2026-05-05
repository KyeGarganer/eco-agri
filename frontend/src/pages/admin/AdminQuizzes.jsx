// src/pages/admin/AdminQuizzes.jsx

import { useState, useEffect } from 'react';
import { lessonsAPI, quizzesAPI } from '../../services/api';
import Layout from '../../components/common/Layout';
import toast from 'react-hot-toast';

// ─────────────────────────────────────────────
// MODAL
// ─────────────────────────────────────────────
const QuizModal = ({ quiz, lessons, onClose, onSaved }) => {
  const isEditing = !!quiz;

  const [form, setForm] = useState({
    lesson_id: quiz?.lesson_id || '',
    question: quiz?.question || '',
    options: Array.isArray(quiz?.options) ? quiz.options : ['', '', '', ''],
    correct_answer: quiz?.correct_answer || '',
  });

  const [saving, setSaving] = useState(false);

  const setOption = (i, val) => {
    const updated = [...form.options];
    updated[i] = val;
    setForm(prev => ({ ...prev, options: updated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const opts = form.options.map(o => o.trim()).filter(Boolean);

    if (!form.lesson_id) return toast.error('Select a lesson');
    if (!form.question.trim()) return toast.error('Question required');
    if (opts.length < 2) return toast.error('At least 2 options required');
    if (!form.correct_answer) return toast.error('Select correct answer');
    if (!opts.includes(form.correct_answer))
      return toast.error('Correct answer must match option');

    setSaving(true);

    try {
      const payload = {
        lesson_id: form.lesson_id,
        question: form.question,
        options: opts,
        correct_answer: form.correct_answer,
      };

      if (isEditing) {
        await quizzesAPI.update(quiz.id, payload);
        toast.success('Updated!');
      } else {
        await quizzesAPI.create(payload);
        toast.success('Created!');
      }

      onSaved();
    } catch (err) {
      console.error(err);
      toast.error('Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={e => e.stopPropagation()}>

        <div style={header}>
          <h3 style={{ margin: 0 }}>
            {isEditing ? 'Edit Quiz' : 'Create Quiz'}
          </h3>
          <button style={closeBtn} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>

          {/* LESSON */}
          <div style={field}>
            <label>Lesson</label>
            <select
              className="form-control"
              value={form.lesson_id}
              onChange={e =>
                setForm(prev => ({ ...prev, lesson_id: e.target.value }))
              }
              disabled={isEditing}
            >
              <option value="">Select lesson</option>
              {(lessons || []).map(l => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>

          {/* QUESTION */}
          <div style={field}>
            <label>Question</label>
            <textarea
              className="form-control"
              value={form.question}
              onChange={e =>
                setForm(prev => ({ ...prev, question: e.target.value }))
              }
            />
          </div>

          {/* OPTIONS */}
          <div style={field}>
            <label>Options</label>
            {(form.options || []).map((opt, i) => (
              <div key={i} style={optionRow}>
                <span>{String.fromCharCode(65 + i)}.</span>
                <input
                  className="form-control"
                  value={opt}
                  onChange={e => setOption(i, e.target.value)}
                />
              </div>
            ))}
          </div>

          {/* CORRECT */}
          <div style={field}>
            <label>Correct Answer</label>
            <select
              className="form-control"
              value={form.correct_answer}
              onChange={e =>
                setForm(prev => ({
                  ...prev,
                  correct_answer: e.target.value,
                }))
              }
            >
              <option value="">Select answer</option>
              {form.options
                .filter(o => o.trim())
                .map((opt, i) => (
                  <option key={i} value={opt}>
                    {opt}
                  </option>
                ))}
            </select>
          </div>

          <div style={footer}>
            <button type="button" onClick={onClose} style={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} style={btnPrimary}>
              {saving ? 'Saving...' : isEditing ? 'Update' : 'Create'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────
const AdminQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [lessons, setLessons] = useState([]); // 🔥 FIXED SAFE STATE
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState('');

  const fetchData = async () => {
    setLoading(true); // 🔥 FIX: prevents blank dropdown glitch

    try {
      const [qRes, lRes] = await Promise.all([
        quizzesAPI.getAll(),
        lessonsAPI.getAll(),
      ]);

      setLessons(lRes?.data || []); // 🔥 FIX SAFE
      setQuizzes(qRes?.data || []);

    } catch (err) {
      console.error(err);
      toast.error('Failed to load data');
      setLessons([]); // 🔥 fallback prevents dropdown disappearance
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (quiz) => {
    if (!window.confirm('Delete quiz?')) return;

    try {
      await quizzesAPI.delete(quiz.id);
      toast.success('Deleted');
      fetchData();
    } catch {
      toast.error('Delete failed');
    }
  };

  const filtered = filter
    ? quizzes.filter(q => String(q.lesson_id) === String(filter))
    : quizzes;

  return (
    <Layout>

      {/* HEADER */}
      <div style={topBar}>
        <div>
          <h1>📝 Manage Quizzes</h1>
          <p>Create MCQ questions per lesson</p>
        </div>

        <button style={addBtn} onClick={() => setModal('create')}>
          + Add Question
        </button>
      </div>

      {/* FILTER DROPDOWN (🔥 FIXED NEVER DISAPPEARS) */}
      <select
        className="form-control"
        value={filter}
        onChange={e => setFilter(e.target.value)}
        style={{ maxWidth: 300, marginBottom: 20 }}
      >
        <option value="">All Lessons</option>

        {(lessons || []).length === 0 ? (
          <option disabled>Loading lessons...</option>
        ) : (
          lessons.map(l => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))
        )}
      </select>

      {/* QUIZZES */}
      {loading ? (
        <p>Loading...</p>
      ) : filtered.length === 0 ? (
        <p>No quizzes found</p>
      ) : (
        filtered.map((quiz, i) => (
          <div key={quiz.id} style={card}>

            <h3>Q{i + 1}: {quiz.question}</h3>

            <div style={optionsWrap}>
              {(quiz.options || []).map((opt, idx) => (
                <span
                  key={idx}
                  style={{
                    ...chip,
                    background:
                      opt === quiz.correct_answer ? '#dcfce7' : '#f3f4f6',
                  }}
                >
                  {opt === quiz.correct_answer && '✓ '}
                  {opt}
                </span>
              ))}
            </div>

            <div style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>

                {/* EDIT BUTTON */}
                <button
                  onClick={() => setModal(quiz)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: '1px solid #16a34a',
                    background: '#ecfdf5',
                    color: '#166534',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: '0.2s',
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = '#dcfce7';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = '#ecfdf5';
                  }}
                >
                  ✏️ Edit
                </button>

                {/* DELETE BUTTON */}
                <button
                  onClick={() => handleDelete(quiz)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '10px',
                    border: '1px solid #ef4444',
                    background: '#fef2f2',
                    color: '#b91c1c',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: '0.2s',
                  }}
                  onMouseOver={e => {
                    e.currentTarget.style.background = '#fee2e2';
                  }}
                  onMouseOut={e => {
                    e.currentTarget.style.background = '#fef2f2';
                  }}
                >
                  🗑 Delete
                </button>

              </div>
            </div>

          </div>
        ))
      )}

      {/* MODAL */}
      {modal && (
        <QuizModal
          quiz={modal === 'create' ? null : modal}
          lessons={lessons}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null);
            fetchData();
          }}
        />
      )}

    </Layout>
  );
};

export default AdminQuizzes;

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const topBar = {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: 20,
  flexWrap: 'wrap',
  gap: 10,
};

const addBtn = {
  background: '#16a34a',
  color: '#fff',
  border: 'none',
  padding: '10px 16px',
  borderRadius: 10,
};

const card = {
  background: '#fff',
  padding: 16,
  borderRadius: 12,
  border: '1px solid #eee',
  marginBottom: 12,
};

const optionsWrap = {
  display: 'flex',
  gap: 8,
  flexWrap: 'wrap',
  marginTop: 10,
};

const chip = {
  padding: '5px 10px',
  borderRadius: 8,
};

const editBtn = {
  marginRight: 8,
};

const deleteBtn = {
  color: 'red',
};

// modal styles
const overlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.6)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
};

const modal = {
  background: '#fff',
  padding: 20,
  borderRadius: 12,
  width: '100%',
  maxWidth: 520,
};

const header = {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: 15,
};

const closeBtn = {
  border: 'none',
  background: '#eee',
  borderRadius: 8,
  width: 30,
  height: 30,
};

const field = { marginBottom: 12 };

const optionRow = {
  display: 'flex',
  gap: 10,
  marginTop: 6,
};

const footer = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
  marginTop: 15,
};

const btnPrimary = {
  background: '#16a34a',
  color: '#fff',
  border: 'none',
  padding: '10px 14px',
  borderRadius: 10,
};

const btnSecondary = {
  background: '#eee',
  border: 'none',
  padding: '10px 14px',
  borderRadius: 10,
};
