import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import Globosearch from './globosearch';
import SettingsDropdown from 'views/settings_dropdown';
import ScoreSelector from './score_selector'
import style from './header.scss';
import logo from './logo.png';

const LINKS = [
 { name: 'Dashboard', to: '/dashboard' },
 { name: 'Users', to: '/users' },
 { name: 'Accounts', to: '/account-overview' },
 { name: 'Activity', to: '/activity' },
 { name: 'Segments', to: '/segments/users' },
];

const Header = ({ product }) => (
  <header className={ style.header }>
    <nav className={ style.primary }>
      <ul>
        <li className={ style.logo }>
          <Link to="/dashboard"><img src={logo} height={33} /></Link>
        </li>
        <li className={ style.settings }>
          <SettingsDropdown />
        </li>
        <li className={ style.destinations }>
          <Link to="/destinations">Destinations</Link>
        </li>
      </ul>
    </nav>
    <nav className={ style.secondary }>
      <ScoreSelector />
      <ul className={ style.list }>
        {LINKS.map(({ name, to }) => (
          <li key={name} className={style.navItem}>
            <NavLink to={to} activeClassName={style.active}>
              {name}
            </NavLink>
          </li>
        ))}
        <li className={ style.search }>
          <Globosearch product={product} />
        </li>
      </ul>
    </nav>
  </header>
);

export default Header;
