// src/pages/user/LessonsPage.jsx
// Displays all lessons in a card grid. Users can click to view and take the quiz.

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { lessonsAPI } from '../../services/api';
import Layout from '../../components/common/Layout';

const LessonsPage = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    lessonsAPI.getAll()
      .then(res => setLessons(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = lessons.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    (l.category || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <h1 className="section-title">📚 Lessons</h1>
      <p className="section-subtitle">Browse and learn about sustainable agricultural practices.</p>

      {/* Search */}
      <div style={{ marginBottom: '24px', maxWidth: '380px' }}>
        <input
          type="text" className="form-control"
          placeholder="🔍  Search lessons..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🌿</div>
          <p>{search ? 'No lessons match your search.' : 'No lessons available yet.'}</p>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map(lesson => (
            <Link to={`/lessons/${lesson.id}`} key={lesson.id} className="card lesson-link-card">
              <div
                className="lesson-thumb"
                style={{ background: lesson.image_url ? `url(${lesson.image_url}) center/cover` : 'linear-gradient(135deg,#2e7d4f,#4caf78)' }}
              >
                {!lesson.image_url && <span style={{ fontSize: '2.6rem' }}>🌾</span>}
              </div>
              <div className="card-body">
                {lesson.category && <span className="badge badge-green" style={{ marginBottom: '8px' }}>{lesson.category}</span>}
                <h3 style={{ fontSize: '1.05rem', marginBottom: '8px' }}>{lesson.title}</h3>
                <p style={{ fontSize: '0.87rem', color: 'var(--gray-600)', marginBottom: '14px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {lesson.description || 'Click to read this lesson.'}
                </p>
                <span className="btn btn-secondary btn-sm">Read Lesson →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default LessonsPage;
