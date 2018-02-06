import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import MaterialIcon from 'material-icons-react';
import Globosearch from './globosearch';
import Select from 'components/select';

import style from './header.scss';
import logo from './logo.png';

const Header = ({ product }) => (
  <header className={ style.header }>
    <nav className={ style.primary }>
      <ul>
        <li className={ style.logo }><Link to="/"><img src={logo} height={33} /></Link></li>

        <li className={ style.settings }><Link to="/settings">Settings</Link></li>
        <li className={ style.destinations }><Link to="/destinations">Destinations</Link></li>
        <li className={ style.sources }><Link to="/sources">Sources</Link></li>
      </ul>
    </nav>
    <nav className={ style.secondary }>
      <ul>
        <li className={ style.navItem }>
          <NavLink
            to="/dashboard"
            activeClassName={ style.active }
          >
            Dashboard
          </NavLink>
        </li>
        <li className={ style.navItem }>
          <NavLink
            to="/users"
            activeClassName={ style.active }
          >
            Users
          </NavLink>
        </li>
        <li className={ style.navItem }>
          <NavLink
            to="/account-overview"
            activeClassName={ style.active }
          >
            Accounts
          </NavLink>
        </li>
        <li className={ style.navItem }>
          <NavLink
            to="/activity"
            activeClassName={ style.active }
          >
            Activity
          </NavLink>
        </li>
        <li className={ style.navItem }>
          <NavLink
            to="/segments"
            activeClassName={ style.active }
          >
            Segments
          </NavLink>
        </li>

        <li className={ style.search }>
          <Globosearch product={product} />
        </li>
      </ul>
    </nav>
  </header>
);

export default Header;
