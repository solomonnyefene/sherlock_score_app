import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import style from './header.scss';
import EditFilterButton from 'views/filters/edit_filter_button';

import MaterialIcon from 'material-icons-react';

import Select from 'components/select';

const Header = () => (
  <header className={ style.header }>
    <nav className={ style.primary }>
      <ul>
        <li className={ style.logo }><Link to="/"><img src="/assets/logo.png" height={33} /></Link></li>

        <li className={ style.settings }><Link to="/settings">Company</Link></li>
        <li className={ style.destinations }><Link to="/destinations">Destinations</Link></li>
        <li className={ style.sources }><Link to="/sources">Sources</Link></li>
      </ul>
    </nav>
    <nav className={ style.secondary }>
      <ul>
        <li className={ style.navItem }>
          <EditFilterButton />
        </li>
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
            to="/people"
            activeClassName={ style.active }
          >
            People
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
          <input type="text" placeholder="Search email or name" />
        </li>
      </ul>
    </nav>
  </header>
);

export default Header;
