// src/pages/user/LessonDetailPage.jsx
// Shows the full lesson content, then lets users take the attached quiz.
// Answers are submitted to the backend; results are shown inline.

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { lessonsAPI, quizzesAPI, scoresAPI } from '../../services/api';
import Layout from '../../components/common/Layout';
import toast from 'react-hot-toast';
import '../../style/lessonDetailPage.css';

const LessonDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [answers, setAnswers] = useState({});   // { quiz_id: selected_answer }
  const [result, setResult] = useState(null); // submitted result from server
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [view, setView] = useState('lesson');   // 'lesson' | 'quiz'

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lRes, qRes] = await Promise.all([
          lessonsAPI.getById(id),
          quizzesAPI.getByLesson(id),
        ]);
        setLesson(lRes.data);
        setQuizzes(qRes.data);
      } catch {
        toast.error('Lesson not found.');
        navigate('/lessons');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleAnswer = (quiz_id, option) => {
    if (result) return; // Lock answers after submission
    setAnswers(prev => ({ ...prev, [quiz_id]: option }));
  };

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < quizzes.length) {
      return toast.error('Please answer all questions before submitting.');
    }
    setSubmitting(true);
    try {
      const payload = {
        lesson_id: id,
        answers: Object.entries(answers).map(([quiz_id, selected_answer]) => ({
          quiz_id, selected_answer,
        })),
      };
      const res = await scoresAPI.submit(payload);
      setResult(res.data);
      toast.success('Quiz submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const scoreColor = (s) => s >= 80 ? '#2e7d4f' : s >= 50 ? '#f5b942' : '#d64045';

  if (loading) return (
    <Layout><div className="spinner-wrap"><div className="spinner" /></div></Layout>
  );

  return (
    <Layout>
      {/* Back */}
      <button className="btn btn-secondary btn-sm" style={{ marginBottom: '20px' }} onClick={() => navigate('/lessons')}>
        ← Back to Lessons
      </button>

      {/* Lesson header */}
      <div className="lesson-header card">
        {lesson.image_url && (
          <img src={lesson.image_url} alt={lesson.title} className="lesson-hero-img" />
        )}
        <div className="card-body">
          {lesson.category && <span className="badge badge-green" style={{ marginBottom: '10px' }}>{lesson.category}</span>}
          <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{lesson.title}</h1>
          {lesson.description && <p style={{ color: 'var(--gray-600)', fontSize: '1rem' }}>{lesson.description}</p>}
        </div>
      </div>

      {/* Tab switcher */}
      <div className="lesson-tabs">
        <button className={`lesson-tab-btn ${view === 'lesson' ? 'active' : ''}`} onClick={() => setView('lesson')}>
          📖 Lesson Content
        </button>
        {quizzes.length > 0 && (
          <button className={`lesson-tab-btn ${view === 'quiz' ? 'active' : ''}`} onClick={() => setView('quiz')}>
            📝 Take Quiz ({quizzes.length} questions)
          </button>
        )}
      </div>

      {/* Lesson content */}
      {view === 'lesson' && (
        <div className="card">
          <div className="card-body lesson-content">
            {lesson.content.split('\n').map((para, i) =>
              para.trim() ? <p key={i}>{para}</p> : <br key={i} />
            )}
          </div>
          {quizzes.length > 0 && (
            <div style={{ padding: '0 24px 24px' }}>
              <button className="btn btn-primary" onClick={() => setView('quiz')}>
                Take the Quiz →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quiz */}
      {view === 'quiz' && (
        <div>
          {/* Result banner */}
          {result && (
            <div className="quiz-result-banner">
              <div className="quiz-result-score" style={{ color: scoreColor(result.score) }}>
                {result.score}%
              </div>
              <div>
                <h3>Quiz Complete!</h3>
                <p>You got <strong>{result.correct}</strong> out of <strong>{result.total}</strong> correct.</p>
              </div>
            </div>
          )}

          {/* Questions */}
          {quizzes.map((quiz, idx) => {
            const detail = result?.details?.find(d => d.quiz_id === quiz.id);
            return (
              <div key={quiz.id} className="quiz-card card">
                <div className="card-body">
                  <p className="quiz-question">
                    <span className="quiz-num">Q{idx + 1}.</span> {quiz.question}
                  </p>
                  <div className="quiz-options">
                    {quiz.options.map((opt, oi) => {
                      let optClass = 'quiz-option';
                      if (answers[quiz.id] === opt) optClass += ' selected';
                      if (detail) {
                        if (opt === detail.correct_answer) optClass += ' correct';
                        else if (opt === detail.selected_answer && !detail.is_correct) optClass += ' wrong';
                      }
                      return (
                        <button
                          key={oi}
                          className={optClass}
                          onClick={() => handleAnswer(quiz.id, opt)}
                        >
                          <span className="opt-letter">{String.fromCharCode(65 + oi)}</span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Submit */}
          {!result && (
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={submitting}
              style={{ marginTop: '8px' }}
            >
              {submitting ? 'Submitting…' : `Submit Quiz (${Object.keys(answers).length}/${quizzes.length} answered)`}
            </button>
          )}

          {result && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={handleRetake}>
                🔄 Retake Quiz
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/my-scores')}>
                View My Scores
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/lessons')}>
                Back to Lessons
              </button>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default LessonDetailPage;
