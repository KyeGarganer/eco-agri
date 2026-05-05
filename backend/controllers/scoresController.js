// controllers/scoresController.js
// Handles quiz score submission and retrieval.
// Users submit answers → scores are computed and stored.
// Admin can view all scores; users only see their own.

import supabase from '../config/supabase.js';

// ── Submit quiz answers and compute score ─────────────────────────────────────
export const submitScore = async (req, res) => {
  const { lesson_id, answers } = req.body;
  // answers: [{ quiz_id, selected_answer }, ...]
  const user_id = req.user.id;

  if (!lesson_id || !answers || !Array.isArray(answers)) {
    return res.status(400).json({ message: 'lesson_id and answers array are required.' });
  }

  // Fetch correct answers for this lesson's quizzes
  const quizIds = answers.map((a) => a.quiz_id);
  const { data: quizzes, error: quizError } = await supabase
    .from('quizzes')
    .select('id, correct_answer')
    .in('id', quizIds);

  if (quizError) return res.status(500).json({ message: quizError.message });

  // Compare submitted answers with correct ones
  let correct = 0;
  const details = answers.map((a) => {
    const quiz = quizzes.find((q) => q.id === a.quiz_id);
    const isCorrect = quiz && quiz.correct_answer === a.selected_answer;
    if (isCorrect) correct++;
    return {
      quiz_id: a.quiz_id,
      selected_answer: a.selected_answer,
      correct_answer: quiz?.correct_answer,
      is_correct: isCorrect,
    };
  });

  const total = answers.length;
  const score = Math.round((correct / total) * 100);

  // Save score to database
  const { data: savedScore, error: saveError } = await supabase
    .from('scores')
    .insert({
      user_id,
      lesson_id,
      score,
      correct_count: correct,
      total_questions: total,
    })
    .select()
    .single();

  if (saveError) return res.status(500).json({ message: saveError.message });

  return res.status(201).json({
    message: 'Quiz submitted!',
    score,
    correct,
    total,
    details,
    record: savedScore,
  });
};

// ── Get scores for the logged-in user ────────────────────────────────────────
export const getMyScores = async (req, res) => {
  const user_id = req.user.id;

  const { data, error } = await supabase
    .from('scores')
    .select('*, lessons(title, category)')
    .eq('user_id', user_id)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json(data);
};

// ── Get all scores (admin only) ───────────────────────────────────────────────
export const getAllScores = async (req, res) => {
  const { data, error } = await supabase
    .from('scores')
    .select('*, lessons(title, category), profiles(full_name, email)')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json(data);
};
