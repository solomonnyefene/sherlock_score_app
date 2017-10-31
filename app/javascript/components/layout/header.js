import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import style from './header.scss';

const Header = () => (
  <header className={ style.header }>
    <nav className={ style.primary }>
      <ul>
        <li className={ style.logo }><Link to="/">logo</Link></li>

        <li className={ style.settings }><Link to="/settings">Company</Link></li>
        <li className={ style.sources }><Link to="/sources">Sources</Link></li>
      </ul>
    </nav>
    <nav className={ style.secondary }>
      <ul>
        <li className={ style.score }><Link to="/score">score</Link></li>
        <li>
          <NavLink
            to="/dashboard"
            activeClassName={ style.active }
          >
            Dashboard
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/people"
            activeClassName={ style.active }
          >
            People
          </NavLink>
        </li>
        <li>
          <NavLink
            to="/segments"
            activeClassName={ style.active }
          >
            Segments
          </NavLink>
        </li>

        <li className={ style.search }><Link to="/search">search</Link></li>
      </ul>
    </nav>
  </header>
);

export default Header;
