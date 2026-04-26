import React from 'react';
import { Link } from 'react-router-dom';

export default function Nav() {
  return (
    <nav className="nav">
      <Link to="/">Home</Link>
      <Link to="/submit">Submit</Link>
      <Link to="/admin/login">Admin</Link>
    </nav>
  );
}
