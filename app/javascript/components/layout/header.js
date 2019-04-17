import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link, NavLink, withRouter } from 'react-router-dom';

import style from './header.scss';
import logo from '../../../assets/images/sherlock.png';
import SettingsDropdown from 'views/settings_dropdown';
import GlobalSearch from 'features/global_search/containers/index';
import ScoreSelector from 'features/score/containers/score_selector';
import { injectStores } from 'lib/stores';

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
    ];

    return (
      <header className={style.header}>
        <nav className={style.container}>
          <Link to={`/scores/${id}/dashboard`}>
            <img src={logo} className={style.logo} />
          </Link>
          <div className={style.links}>
            <ScoreSelector />
            {/* {links.map(({ name, to }) => (
              <li key={name} className={style.navItem}>
                <NavLink exact to={to} activeClassName={style.active}>
                  {name}
                </NavLink>
              </li>
            ))} */}
          </div>
          <SettingsDropdown />
          {/* <ul>
            <li className={style.logo}>
              
            </li>
            <li className={style.settings}>
              
            </li>
            <li className={style.destinations}>
              <Link to={`/scores/${id}/destinations`}>Connections</Link>
            </li>
          </ul> */}
        </nav>
        {/* <nav className={style.secondary}>
          
          <ul className={style.list}>
            
            <li className={style.search}>
              <GlobalSearch product={product} />
            </li>
          </ul>
        </nav> */}
      </header>
    );
  }
}

export default Header;
