import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { Link, NavLink, withRouter } from 'react-router-dom';

import style from './header.module.scss';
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
    history: PropTypes.object.isRequired,
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  render() {
    const {
      scoresStore,
      history: {
        location: { pathname }
      },
      hasEmail,
      hasWorkflows
    } = this.props;

    const id = scoresStore.currentScoreId;
    const profilesActive =
      !pathname.match(/\/alerts/) && !pathname.includes('/destinations');

    const links = [
      {
        name: 'Connections',
        to: `/scores/${id}/destinations`
      }
    ];

    if (!hasWorkflows) {
      links.unshift({
        name: 'Alerts',
        to: '/alerts'
      });
    }

    if (hasWorkflows) {
      links.unshift({
        name: 'Workflows',
        to: '/workflows'
      });
    }

    if (hasEmail) {
      links.push({
        name: 'Emails',
        to: '/emails'
      });
    }

    return (
      <header className={style.header}>
        <nav className={style.container}>
          <Link to={`/scores/${id}/dashboard`}>
            <img src={logo} className={style.logo} />
          </Link>
          <div className={style.links}>
            <ScoreSelector active={profilesActive} />
            {links.map(({ name, to }) => (
              <div key={`link-to-${name}`} className={style.link}>
                <NavLink exact to={to} activeClassName={style.active}>
                  {name}
                </NavLink>
              </div>
            ))}
          </div>
          <SettingsDropdown />
        </nav>
      </header>
    );
  }
}

export default Header;
