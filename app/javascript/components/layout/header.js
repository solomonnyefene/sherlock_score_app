import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link, NavLink, withRouter } from 'react-router-dom';
import Globosearch from './globosearch';
import SettingsDropdown from 'views/settings_dropdown';
import ScoreSelector from 'features/score/containers/score_selector';
import style from './header.scss';
import logo from './logo.png';
import { injectStores } from 'lib/stores';
import { segmentsPath } from 'features/segments/routes/helpers';

const stores = {
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@observer
class Header extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  render () {
    const { scoresStore, product } = this.props;
    const id = scoresStore.currentScoreId;
    const links = [
      { name: 'Dashboard', to: `/scores/${id}/dashboard` },
      { name: 'Users', to: `/scores/${id}/users` },
      { name: 'Accounts', to: `/scores/${id}/accounts` },
      { name: 'Activity', to: `/scores/${id}/activity` },
      { name: 'Segments', to: segmentsPath({ scope: 'user' }) },
    ];

    return (
      <header className={style.header}>
        <nav className={style.primary}>
          <ul>
            <li className={style.logo}>
              <Link to={`/scores/${id}/dashboard`}>
                <img src={logo} height={33} />
              </Link>
            </li>
            <li className={style.settings}>
              <SettingsDropdown />
            </li>
            <li className={style.destinations}>
              <Link to={`/scores/${id}/destinations`}>Destinations</Link>
            </li>
          </ul>
        </nav>
        <nav className={style.secondary}>
          <ScoreSelector />
          <ul className={style.list}>
            {links.map(({ name, to }) => (
              <li key={name} className={style.navItem}>
                <NavLink exact to={to} activeClassName={style.active}>
                  {name}
                </NavLink>
              </li>
            ))}
            <li className={style.search}>
              <Globosearch product={product} />
            </li>
          </ul>
        </nav>
      </header>
    );
  }
}

export default Header;
