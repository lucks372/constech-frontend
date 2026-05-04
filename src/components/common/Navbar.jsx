import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <span className="navbar-brand">Constech</span>
      <NavLink to="/"          end className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Dashboard</NavLink>
      <NavLink to="/inventory"     className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Inventory</NavLink>
      <NavLink to="/logs"          className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Logs</NavLink>
      <NavLink to="/queue"         className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>Delivery Queue</NavLink>
    </nav>
  );
}