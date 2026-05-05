// src/components/common/Navbar.jsx
// Top navigation bar. Shows different links for admin vs regular users.
// Handles logout and displays the current user's name.

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import '../../style/navbar.css';

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch (_) { }
    logout();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  const isActive = (path) => location.pathname.startsWith(path) ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🌱</span>
        <span className="brand-text">Eco-Agri Academy</span>
      </div>

      <div className="navbar-links">
        {isAdmin ? (
          <>
            <Link to="/admin/dashboard" className={isActive('/admin/dashboard')}>Dashboard</Link>
            <Link to="/admin/lessons" className={isActive('/admin/lessons')}>Lessons</Link>
            <Link to="/admin/quizzes" className={isActive('/admin/quizzes')}>Quizzes</Link>
            <Link to="/admin/scores" className={isActive('/admin/scores')}>Scores</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" className={isActive('/dashboard')}>Home</Link>
            <Link to="/lessons" className={isActive('/lessons')}>Lessons</Link>
            <Link to="/my-scores" className={isActive('/my-scores')}>My Scores</Link>
          </>
        )}
      </div>

      <div className="navbar-user">
        <div className="user-info">
          <span className="user-avatar">{user?.full_name?.charAt(0).toUpperCase()}</span>
          <span className="user-name">{user?.full_name}</span>
          {isAdmin && <span className="badge badge-green">Admin</span>}
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
          Sign Out
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
