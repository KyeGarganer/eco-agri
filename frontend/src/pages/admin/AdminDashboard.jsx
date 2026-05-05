// src/pages/admin/AdminDashboard.jsx
// Overview page for admins showing platform-wide stats.

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { lessonsAPI, quizzesAPI, scoresAPI } from '../../services/api';
import Layout from '../../components/common/Layout';

const AdminDashboard = () => {
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([lessonsAPI.getAll(), quizzesAPI.getAll(), scoresAPI.getAll()])
      .then(([l, q, s]) => {
        setLessons(l.data);
        setQuizzes(q.data);
        setScores(s.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const avgScore = scores.length
    ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length)
    : 0;

  const scoreColor = (s) => s >= 80 ? 'score-high' : s >= 50 ? 'score-medium' : 'score-low';

  const stats = [
    { icon: '📚', label: 'Total Lessons', value: lessons.length, link: '/admin/lessons', color: '#e8f5ee' },
    { icon: '📝', label: 'Total Quizzes', value: quizzes.length, link: '/admin/quizzes', color: '#fff8e7' },
    { icon: '📊', label: 'Quiz Attempts', value: scores.length, link: '/admin/scores', color: '#f5ede4' },
    { icon: '🏆', label: 'Platform Avg', value: `${avgScore}%`, link: '/admin/scores', color: '#eef2ff' },
  ];

  return (
    <Layout>
      <h1 className="section-title">Admin Dashboard</h1>
      <p className="section-subtitle">Manage lessons, quizzes, and track user performance.</p>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid-2" style={{ marginBottom: '36px' }}>
            {stats.map(stat => (
              <Link to={stat.link} key={stat.label} style={{ textDecoration: 'none' }}>
                <div className="card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', border: '1px solid var(--gray-200)', transition: 'transform 0.2s, box-shadow 0.2s' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                >
                  <div style={{ width: 56, height: 56, borderRadius: '14px', background: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.7rem', flexShrink: 0 }}>
                    {stat.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--green-dark)' }}>{stat.value}</div>
                    <div style={{ fontSize: '0.87rem', color: 'var(--gray-600)', fontWeight: 600 }}>{stat.label}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Quick actions */}
          <h2 className="section-title" style={{ marginBottom: '16px' }}>Quick Actions</h2>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '36px' }}>
            <Link to="/admin/lessons" className="btn btn-primary">+ Add Lesson</Link>
            <Link to="/admin/quizzes" className="btn btn-secondary">+ Add Quiz</Link>
            <Link to="/admin/scores" className="btn btn-secondary">📊 View Scores</Link>
          </div>

          {/* Recent quiz attempts */}
          <h2 className="section-title" style={{ marginBottom: '6px' }}>Recent Quiz Attempts</h2>
          <p className="section-subtitle">Latest submissions across all users</p>

          {scores.length === 0 ? (
            <div className="empty-state"><div className="icon">📋</div><p>No quiz attempts yet.</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Student</th><th>Lesson</th><th>Score</th><th>Correct</th><th>Date</th></tr>
                </thead>
                <tbody>
                  {scores.slice(0, 10).map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 700 }}>{s.profiles?.full_name || '—'}</td>
                      <td>{s.lessons?.title || '—'}</td>
                      <td><span className={scoreColor(s.score)} style={{ fontSize: '1rem' }}>{s.score}%</span></td>
                      <td>{s.correct_count}/{s.total_questions}</td>
                      <td style={{ color: 'var(--gray-600)', fontSize: '0.88rem' }}>{new Date(s.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

export default AdminDashboard;
