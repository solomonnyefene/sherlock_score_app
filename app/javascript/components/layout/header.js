import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link, NavLink, withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import GlobalSearch from 'features/global_search/containers/index';
import ScoreSelector from 'features/score/containers/score_selector';
import SettingsDropdown from 'views/settings_dropdown';
import logo from '../../../assets/images/sherlock.png';
import { injectStores } from 'lib/stores';
const {
  limits: {
    actions: { count, limited } = {},
    premium_actions: { limited: premiumLimited } = {},
  } = { actions: {} },
} = React.useContext(AccountContext);
const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class Header extends Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    account: PropTypes.object.isRequired,
  };

  render() {
    const {
      scoresStore,
      history: {
        location: { pathname },
      },
      hasEmail,
      hasWorkflows,
      account,
    } = this.props;
    const {
      limits: {
        actions: { count, limited } = {},
        premium_actions: { limited: premiumLimited } = {},
      } = { actions: {} },
    } = account;

    const id = scoresStore.currentScoreId;
    const profilesActive =
      !pathname.match(/\/alerts/) && !pathname.includes('/destinations');

    const links = [
      {
        name: 'Connections',
        to: `/scores/${id}/destinations`,
        active: true,
      },
    ];

    if (hasEmail) {
      links.unshift({
        name: 'Outreach',
        to: '/emails',
        active: !premiumLimited,
      });
    }

    if (hasWorkflows) {
      links.unshift({
        name: 'Actions',
        to: '/actions',
        active: true,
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
            {links.map(({ name, to, active }) => (
              <div
                key={`link-to-${name}`}
                className="text-xs uppercase text-white opacity-50 mr-8"
              >
                <NavLink
                  exact
                  to={active ? to : '#'}
                  activeClassName="text-white opacity-100"
                >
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
