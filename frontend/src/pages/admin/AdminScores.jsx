// src/pages/admin/AdminScores.jsx
// Shows all quiz scores across all users. Filterable by lesson.

import { useState, useEffect } from 'react';
import { scoresAPI, lessonsAPI } from '../../services/api';
import Layout from '../../components/common/Layout';

const AdminScores = () => {
  const [scores, setScores] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState(''); // lesson_id

  useEffect(() => {
    Promise.all([scoresAPI.getAll(), lessonsAPI.getAll()])
      .then(([sRes, lRes]) => { setScores(sRes.data); setLessons(lRes.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const scoreColor = (s) => s >= 80 ? 'score-high' : s >= 50 ? 'score-medium' : 'score-low';
  const filtered = filter ? scores.filter(s => s.lesson_id === filter) : scores;

  const avg = filtered.length ? Math.round(filtered.reduce((a, s) => a + s.score, 0) / filtered.length) : 0;
  const pass = filtered.filter(s => s.score >= 75).length;

  const exportCSV = () => {
    const rows = [
      ['#', 'Student', 'Email', 'Lesson', 'Category', 'Score', 'Correct', 'Total', 'Result', 'Date'],
      ...filtered.map((s, i) => [
        i + 1,
        s.profiles?.full_name || '',
        s.profiles?.email || '',
        s.lessons?.title || '',
        s.lessons?.category || '',
        s.score + '%',
        s.correct_count,
        s.total_questions,
        s.score >= 75 ? 'Passed' : 'Failed',
        new Date(s.created_at).toLocaleDateString('en-PH'),
      ])
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eco-agri-scores-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 className="section-title" style={{ marginBottom: '4px' }}>📊 Student Scores</h1>
          <p className="section-subtitle">View quiz performance across all students</p>
        </div>
        {filtered.length > 0 && (
          <button className="btn btn-secondary" onClick={exportCSV}>⬇ Export CSV</button>
        )}
      </div>

      {/* Summary */}
      {filtered.length > 0 && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {[
            { icon: '📋', label: 'Total Attempts', value: filtered.length },
            { icon: '📈', label: 'Average Score', value: `${avg}%` },
            { icon: '✅', label: 'Passed (≥75%)', value: pass },
            { icon: '❌', label: 'Failed (<75%)', value: filtered.length - pass },
          ].map(stat => (
            <div key={stat.label} className="card" style={{ flex: '1', minWidth: '130px', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid var(--gray-200)' }}>
              <span style={{ fontSize: '1.5rem' }}>{stat.icon}</span>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--green-dark)' }}>{stat.value}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', fontWeight: 600 }}>{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div style={{ marginBottom: '20px', maxWidth: '340px' }}>
        <select className="form-control" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Lessons</option>
          {lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="spinner-wrap"><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="icon">📊</div><p>No quiz attempts yet.</p></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Email</th>
                <th>Lesson</th>
                <th>Score</th>
                <th>Correct</th>
                <th>Result</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id}>
                  <td style={{ color: 'var(--gray-400)', fontWeight: 700 }}>{i + 1}</td>
                  <td style={{ fontWeight: 700 }}>{s.profiles?.full_name || '—'}</td>
                  <td style={{ fontSize: '0.87rem', color: 'var(--gray-600)' }}>{s.profiles?.email || '—'}</td>
                  <td>{s.lessons?.title || '—'}</td>
                  <td><span className={scoreColor(s.score)} style={{ fontSize: '1.05rem' }}>{s.score}%</span></td>
                  <td>{s.correct_count}/{s.total_questions}</td>
                  <td>
                    {s.score >= 75
                      ? <span className="badge badge-green">Passed</span>
                      : <span className="badge badge-red">Failed</span>
                    }
                  </td>
                  <td style={{ fontSize: '0.87rem', color: 'var(--gray-600)' }}>
                    {new Date(s.created_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

export default AdminScores;
