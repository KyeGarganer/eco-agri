// src/pages/user/MyScoresPage.jsx
// Shows the logged-in user's complete quiz history with scores and details.

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { scoresAPI } from '../../services/api';
import Layout from '../../components/common/Layout';

const MyScoresPage = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    scoresAPI.getMy()
      .then(res => setScores(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const scoreColor = (s) => s >= 80 ? 'score-high' : s >= 50 ? 'score-medium' : 'score-low';
  const total = scores.length;
  const avg = total ? Math.round(scores.reduce((a, s) => a + s.score, 0) / total) : 0;
  const best = total ? Math.max(...scores.map(s => s.score)) : 0;

  return (
    <Layout>
      <h1 className="section-title">🏆 My Scores</h1>
      <p className="section-subtitle">Your complete quiz history</p>

      {/* Summary stats */}
      {total > 0 && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
          {[
            { icon: '📝', label: 'Quizzes Taken', value: total },
            { icon: '📊', label: 'Average Score', value: `${avg}%` },
            { icon: '🌟', label: 'Best Score', value: `${best}%` },
          ].map(stat => (
            <div key={stat.label} className="card" style={{ flex: '1', minWidth: '140px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px', border: '1px solid var(--gray-200)' }}>
              <span style={{ fontSize: '1.8rem' }}>{stat.icon}</span>
              <div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green-dark)' }}>{stat.value}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--gray-600)', fontWeight: 600 }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : scores.length === 0 ? (
        <div className="empty-state">
          <div className="icon">📋</div>
          <p>You haven't taken any quizzes yet. Go read a lesson and take a quiz!</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Lesson</th>
                <th>Category</th>
                <th>Score</th>
                <th>Correct</th>
                <th>Date Taken</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {scores.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--gray-400)', fontWeight: 700 }}>{i + 1}</td>
                  <td style={{ fontWeight: 700 }}>{s.lessons?.title || '—'}</td>
                  <td>{s.lessons?.category ? <span className="badge badge-green">{s.lessons.category}</span> : '—'}</td>
                  <td><span className={scoreColor(s.score)} style={{ fontSize: '1.05rem' }}>{s.score}%</span></td>
                  <td>{s.correct_count} / {s.total_questions}</td>
                  <td style={{ color: 'var(--gray-600)' }}>{new Date(s.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  <td><button className="btn btn-secondary btn-sm" onClick={() => navigate(`/lessons/${s.lesson_id}`)}>Retake</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

export default MyScoresPage;
