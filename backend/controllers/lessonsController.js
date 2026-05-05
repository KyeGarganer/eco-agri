// controllers/lessonsController.js
// CRUD operations for lessons.
// GET is public (any logged-in user), POST/PUT/DELETE are admin-only.

import supabase from '../config/supabase.js';

// ── Get all lessons ──────────────────────────────────────────────────────────
export const getAllLessons = async (req, res) => {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json(data);
};

// ── Get single lesson with its quizzes ──────────────────────────────────────
export const getLessonById = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from('lessons')
    .select('*, quizzes(*)')
    .eq('id', id)
    .single();

  if (error) return res.status(404).json({ message: 'Lesson not found.' });
  return res.status(200).json(data);
};

// ── Create a lesson (admin only) ─────────────────────────────────────────────
export const createLesson = async (req, res) => {
  const { title, description, content, image_url, category } = req.body;

  if (!title || !content) {
    return res.status(400).json({ message: 'Title and content are required.' });
  }

  const { data, error } = await supabase
    .from('lessons')
    .insert({ title, description, content, image_url, category })
    .select()
    .single();

  if (error) return res.status(500).json({ message: error.message });
  return res.status(201).json({ message: 'Lesson created successfully!', lesson: data });
};

// ── Update a lesson (admin only) ─────────────────────────────────────────────
export const updateLesson = async (req, res) => {
  const { id } = req.params;
  const { title, description, content, image_url, category } = req.body;

  const { data, error } = await supabase
    .from('lessons')
    .update({ title, description, content, image_url, category })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json({ message: 'Lesson updated successfully!', lesson: data });
};

// ── Delete a lesson (admin only) ─────────────────────────────────────────────
export const deleteLesson = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase.from('lessons').delete().eq('id', id);

  if (error) return res.status(500).json({ message: error.message });
  return res.status(200).json({ message: 'Lesson deleted successfully.' });
};
