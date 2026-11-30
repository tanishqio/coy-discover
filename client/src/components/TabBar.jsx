import { NavLink } from 'react-router-dom'

function TabBar() {
  return (
    <nav className="tab-bar">
      <NavLink to="/" end className="tab">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z" />
        </svg>
        Home
      </NavLink>
      <NavLink to="/discover" className="tab">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="3" />
          <path d="M12 16s-4-2.4-4-5a2 2 0 0 1 4-.6 2 2 0 0 1 4 .6c0 2.6-4 5-4 5z" />
        </svg>
        Discover
      </NavLink>
    </nav>
  )
}

export default TabBar
