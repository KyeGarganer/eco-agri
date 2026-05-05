// controllers/quizzesController.js
// Manages quiz questions linked to lessons.
// Admin: create / update / delete. Users: fetch quizzes by lesson.

import supabase from '../config/supabase.js';

// ── Get all quizzes for a lesson (user-facing — correct_answer is EXCLUDED) ──
// We intentionally omit correct_answer so it cannot be seen in the API response.
// The score submission endpoint does the server-side comparison instead.
export const getQuizzesByLesson = async (req, res) => {
  const { lesson_id } = req.params;

  const { data, error } = await supabase
    .from('quizzes')
    .select('id, lesson_id, question, options, created_at')
    .eq('lesson_id', lesson_id)
    .order('created_at', { ascending: true });

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json(data);
};

// ── Get all quizzes (admin view) ─────────────────────────────────────────────
export const getAllQuizzes = async (req, res) => {
  const { data, error } = await supabase
    .from('quizzes')
    .select('*, lessons(title)')
    .order('created_at', { ascending: true });

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json(data);
};

// ── Create a quiz question (admin only) ──────────────────────────────────────
export const createQuiz = async (req, res) => {
  try {
    const { lesson_id, question, options, correct_answer } = req.body;

    console.log("Incoming:", req.body);

    if (!lesson_id || !question || !options || !correct_answer) {
      return res.status(400).json({ message: 'All quiz fields are required.' });
    }

    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: 'Options must have at least 2 items.' });
    }

    const { data, error } = await supabase
      .from('quizzes')
      .insert({
        lesson_id: lesson_id.trim(), // ✅ important
        question,
        options,
        correct_answer
      })
      .select()
      .single();

    if (error) {
      console.error("SUPABASE ERROR:", error);
      return res.status(500).json({ message: error.message });
    }

    res.status(201).json(data);

  } catch (err) {
    console.error("SERVER ERROR:", err);
    res.status(500).json({ message: err.message });
  }
};

// ── Update a quiz question (admin only) ──────────────────────────────────────
export const updateQuiz = async (req, res) => {
  const { id } = req.params;
  const { question, options, correct_answer } = req.body;

  const { data, error } = await supabase
    .from('quizzes')
    .update({ question, options, correct_answer })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json({ message: 'Quiz updated!', quiz: data });
};

// ── Delete a quiz question (admin only) ──────────────────────────────────────
export const deleteQuiz = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase.from('quizzes').delete().eq('id', id);

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json({ message: 'Quiz deleted.' });
};
