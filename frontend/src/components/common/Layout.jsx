// src/components/common/Layout.jsx
// Wraps authenticated pages with the Navbar and consistent page structure.

import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div className="page-wrapper">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
