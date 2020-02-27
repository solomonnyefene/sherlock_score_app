import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link, NavLink, withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import GlobalSearch from 'features/global_search/containers/index';
import ScoreSelector from 'features/score/containers/score_selector';
import SettingsDropdown from 'views/settings_dropdown';
import logo from '../../../assets/images/sherlock.png';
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
        name: 'Actions',
        to: '/actions'
      });
    }

    if (hasEmail) {
      links.push({
        name: 'Emails',
        to: '/emails'
      });
    }

    return (
      <header className="bg-sherlockBlue h-16">
        <nav className="flex flex-auto px-8 items-center">
          <Link to={`/scores/${id}/dashboard`}>
            <img src={logo} className="h-16" />
          </Link>
          <div className="flex flex-1 items-center">
            <ScoreSelector active={profilesActive} />
            {links.map(({ name, to }) => (
              <div
                key={`link-to-${name}`}
                className="text-xs uppercase text-white opacity-50 mr-12"
              >
                {name === 'Emails' ? (
                  <a href={to}>{name}</a>
                ) : (
                  <NavLink
                    exact
                    to={to}
                    activeClassName="text-white opacity-100"
                  >
                    {name}
                  </NavLink>
                )}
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
