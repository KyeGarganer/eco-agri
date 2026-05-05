// src/pages/user/UserDashboard.jsx
// Welcome page for regular users. Shows their recent scores and lesson count.

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { lessonsAPI, scoresAPI } from '../../services/api';
import Layout from '../../components/common/Layout';
import '../../style/userDashboard.css';

const UserDashboard = () => {
  const { user } = useAuth();
  const [lessons, setLessons] = useState([]);
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lRes, sRes] = await Promise.all([lessonsAPI.getAll(), scoresAPI.getMy()]);
        setLessons(lRes.data);
        setScores(sRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const avgScore = scores.length
    ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length)
    : 0;

  const scoreColor = (s) => s >= 80 ? 'score-high' : s >= 50 ? 'score-medium' : 'score-low';

  if (loading) return (
    <Layout>
      <div className="spinner-wrap"><div className="spinner" /></div>
    </Layout>
  );

  return (
    <Layout>
      {/* Hero greeting */}
      <div className="welcome-banner">
        <div className="welcome-text">
          <h1>Welcome back, {user?.full_name?.split(' ')[0]}! 👋</h1>
          <p>Continue your learning journey in sustainable agriculture.</p>
        </div>
        <Link to="/lessons" className="btn btn-primary btn-lg">Browse Lessons →</Link>
      </div>

      {/* Stat cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-icon">📚</span>
          <div>
            <div className="stat-value">{lessons.length}</div>
            <div className="stat-label">Lessons Available</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📝</span>
          <div>
            <div className="stat-value">{scores.length}</div>
            <div className="stat-label">Quizzes Taken</div>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🏆</span>
          <div>
            <div className={`stat-value ${scoreColor(avgScore)}`}>{avgScore}%</div>
            <div className="stat-label">Average Score</div>
          </div>
        </div>
      </div>

      {/* Recent lessons */}
      <h2 className="section-title" style={{ marginTop: '36px' }}>Recent Lessons</h2>
      <p className="section-subtitle">Pick up where you left off</p>

      {lessons.length === 0 ? (
        <div className="empty-state"><div className="icon">🌿</div><p>No lessons yet. Check back soon!</p></div>
      ) : (
        <div className="grid-3">
          {lessons.slice(0, 6).map((lesson) => (
            <Link to={`/lessons/${lesson.id}`} key={lesson.id} className="lesson-card card">
              <div className="lesson-card-img" style={{ background: lesson.image_url ? `url(${lesson.image_url})` : 'linear-gradient(135deg,#2e7d4f,#4caf78)' }}>
                {!lesson.image_url && <span className="lesson-placeholder-icon">🌾</span>}
              </div>
              <div className="card-body">
                {lesson.category && <span className="badge badge-green">{lesson.category}</span>}
                <h3 className="lesson-card-title">{lesson.title}</h3>
                <p className="lesson-card-desc">{lesson.description || 'Click to read this lesson.'}</p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Recent scores */}
      {scores.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '40px', marginBottom: '6px' }}>
            <h2 className="section-title">Recent Scores</h2>
            <Link to="/my-scores" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <p className="section-subtitle">Your latest quiz results</p>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Lesson</th><th>Score</th><th>Correct</th><th>Date</th></tr>
              </thead>
              <tbody>
                {scores.slice(0, 5).map((s) => (
                  <tr key={s.id}>
                    <td>{s.lessons?.title || '—'}</td>
                    <td><span className={scoreColor(s.score)}>{s.score}%</span></td>
                    <td>{s.correct_count}/{s.total_questions}</td>
                    <td>{new Date(s.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Layout>
  );
};

export default UserDashboard;
