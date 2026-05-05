// controllers/authController.js
// Handles user registration, login, and logout logic.
// Uses Supabase Auth for credential management and issues JWTs for session handling.

import supabase from '../config/supabase.js';
import jwt from 'jsonwebtoken';

// ── Register a new user ──────────────────────────────────────────────────────
export const register = async (req, res) => {
  const { email, password, full_name } = req.body;

  if (!email || !password || !full_name) {
    return res.status(400).json({ message: 'All fields are required.' });
  }

  // Create user in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name, role: 'user' },
  });

  if (authError) {
    return res.status(400).json({ message: authError.message });
  }

  // Insert profile into public.profiles table
  const { error: profileError } = await supabase.from('profiles').insert({
    id: authData.user.id,
    full_name,
    email,
    role: 'user',
  });

  if (profileError) {
    return res.status(500).json({ message: 'User created but profile save failed.' });
  }

  return res.status(201).json({ message: 'Registration successful! You can now log in.' });
};

// ── Login ────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  // Authenticate with Supabase
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  // Fetch the user's profile (role, full_name)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (profileError) {
    return res.status(500).json({ message: 'Could not fetch user profile.' });
  }

  // Sign our own JWT so the frontend can use it for API requests
  const token = jwt.sign(
    { id: data.user.id, email: profile.email, role: profile.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  return res.status(200).json({
    message: 'Login successful!',
    token,
    user: {
      id: profile.id,
      full_name: profile.full_name,
      email: profile.email,
      role: profile.role,
    },
  });
};

// ── Logout (client just discards the token; this is informational) ───────────
export const logout = (req, res) => {
  return res.status(200).json({ message: 'Logged out successfully.' });
};
