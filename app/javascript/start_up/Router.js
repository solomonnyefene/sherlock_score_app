import { PropTypes as MobxTypes, observer } from 'mobx-react';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Redirect, Route, Switch, withRouter } from 'react-router-dom';

import Accounts from 'features/accounts/containers/index';
import AccountDetails from 'features/accounts/containers/show/details';
import Actions from 'features/actions/containers/index';
import ActionDetails from 'features/actions/containers/show/details';
import Activation from 'features/activation/containers/index';
import ActivationDetails from 'features/activation/containers/index/activation_details.js';
import Events from 'features/activity/containers/index';
import ActivityDetails from 'features/activity/containers/show/index';
import Alerts from 'features/alerts/containers/index';
import AlertDetails from 'features/alerts/containers/show/details';
import Dashboard from 'features/dashboard/containers/dashboard';
import EmailsIndex from 'features/emails/components/index';
import EditScore from 'features/score/containers/edit';
import Score from 'features/score/containers/index';
import NewScore from 'features/score/containers/new';
import Users from 'features/users/containers/index';
import UserDetails from 'features/users/containers/show/details';
import { injectStores } from 'lib/stores';
import MyAccount from 'my_account';
import {
  ConfigureDestination,
  ConnectDestination,
  Destinations,
} from 'routes/destinations';

import Home from 'features/home/containers/home';
import EmailsDetails from '../components/email_details';
import EmailModules from '../components/email_dynamic_modules';
import EmailInsights from '../components/email_insights';
import EmailModule from '../components/email_module';
import EmailSignatures from '../components/email_signatures';
import SherlockSettingsAccount from '../components/sherlock_settings_account';
import SherlockSettingsDataTypes from '../components/sherlock_settings_data_types';
import SherlockSettingsOwner from '../components/sherlock_settings_owner';

import { UserContext } from '../lib/context';
import FourOhFour from './FourOhFour';

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class Router extends Component {
  static propTypes = {
    product: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  render() {
    const {
      product,
      subscription,
      account,
      scoresStore: {
        currentScoreId: scoreId,
        currentScore: { lookback },
      },
    } = this.props; // TODO: pull product from store
    const routeProps = { product };

    // TODO: Group routes
    return (
      <Switch>
        <Route
          exact
          path="/scores"
          render={() => <Score product={product} />}
        />
        <Route
          exact
          path="/scores/new"
          render={() => <NewScore product={product} />}
        />
        <Route
          exact
          path="/scores/:id/edit"
          render={(props) => (
            <UserContext.Consumer>
              {({ features }) => (
                <EditScore
                  account={account}
                  hasAcl={Boolean(features.acl)}
                  id={props.match.params.id}
                  product={product}
                />
              )}
            </UserContext.Consumer>
          )}
        />
        <Redirect from="/dashboard" to={`/scores/${scoreId}/dashboard`} />
        <Route
          exact
          path="/scores/:id/dashboard"
          render={() => <Dashboard product={product} />}
        />
        <Route
          exact
          path="/scores/:id/users"
          render={() => <Users product={product} />}
        />
        <Route
          exact
          path="/scores/:id/users/activation"
          render={() => <Activation scope="user" {...routeProps} />}
        />
        <Route
          exact
          path="/scores/:scoreId/users/:id"
          render={(props) => (
            <UserDetails
              id={props.match.params.id}
              updateKey={props.match.params.id}
              {...props}
              {...routeProps}
            />
          )}
        />
        <Route
          exact
          path="/scores/:id/accounts"
          render={() => <Accounts {...routeProps} />}
        />
        <Route
          exact
          path="/scores/:id/accounts/activation"
          render={() => <Activation scope="group" {...routeProps} />}
        />
        <Route
          exact
          path="/scores/:id/accounts/:groupId"
          render={(props) => (
            <AccountDetails
              id={props.match.params.groupId}
              updateKey={props.match.params.groupId}
              {...props}
              {...routeProps}
            />
          )}
        />
        <Route
          exact
          path="/scores/:id/events"
          render={() => <Events product={product} />}
        />
        <Route
          exact
          path="/scores/:scoreId/events/:id"
          render={(props) => (
            <ActivityDetails
              id={props.match.params.id}
              product={product}
              lookback={lookback}
            />
          )}
        />
        <Route
          exact
          path="/scores/:id/destinations"
          render={(props) => (
            <UserContext.Consumer>
              {({ features }) => {
                return (
                  <Destinations
                    hasGmailConnection={features.emails}
                    {...props}
                    {...routeProps}
                  />
                );
              }}
            </UserContext.Consumer>
          )}
        />
        <Route
          exact
          path="/scores/:id/destinations/:provider/connect"
          component={ConnectDestination}
        />
        <Route
          path="/destinations/:provider"
          render={(props) => (
            <Redirect
              to={`/scores/${scoreId}/destinations/${props.match.params.provider}`}
            />
          )}
        />
        <Route
          exact
          path="/scores/:id/destinations/:provider"
          render={(props) => (
            <UserContext.Consumer>
              {({ features }) => {
                return (
                  <ConfigureDestination
                    hasGmailConnection={features.emails}
                    premiumConnections={
                      !account.limits.premium_connections.limited
                    }
                    {...props}
                    {...routeProps}
                  />
                );
              }}
            </UserContext.Consumer>
          )}
        />
        <Route
          exact
          path="/scores/:id/activation"
          render={(props) => <ActivationDetails {...props} {...routeProps} />}
        />
        <GatekeeperRoute
          condition="home_feed"
          exact
          path="/scores/:id/home"
          redirect="/dashboard"
          render={(props) => <Home  product={product}  />}
        />
         <GatekeeperRoute
          condition="workflows"
          exact
          path="/actions"
          redirect="/alerts"
          render={(props) => <Actions {...routeProps} {...props} />}
        />
        <GatekeeperRoute
          condition="workflows"
          path="/actions/:id"
          render={(props) => (
            <ActionDetails
              id={props.match.params.id}
              updateKey={props.match.params.id}
              {...routeProps}
              {...props}
            />
          )}
        />
        <GatekeeperRoute
          component={Alerts}
          condition={(features) => !features.workflows}
          exact
          path="/alerts"
          redirect="/actions"
        />
        <GatekeeperRoute
          condition={(features) => !features.workflows}
          path="/alerts/:id"
          render={(props) => (
            <AlertDetails
              id={props.match.params.id}
              updateKey={props.match.params.id}
              {...props}
              {...routeProps}
            />
          )}
        />
        <GatekeeperRoute
          condition={(features) => features.workflows}
          path="/alerts/:id/edit"
          render={(props) => (
            <AlertDetails
              id={props.match.params.id}
              updateKey={props.match.params.id}
              {...props}
              {...routeProps}
            />
          )}
        />
        <GatekeeperRoute
          component={EmailsIndex}
          condition="emails"
          exact
          path="/emails"
        />
        <GatekeeperRoute
          component={EmailSignatures}
          condition="emails"
          exact
          path="/emails/settings/signatures"
        />
        <GatekeeperRoute
          component={EmailModules}
          condition="emails"
          exact
          path="/emails/settings/modules"
        />
        <GatekeeperRoute
          condition="emails"
          exact
          path="/emails/settings/modules/:id"
          render={(props) => (
            <EmailModule
              id={props.match.params.id}
              {...routeProps}
              {...props}
            />
          )}
        />
        <GatekeeperRoute
          condition="emails"
          path="/emails/:id/insights"
          render={(props) => (
            <EmailInsights
              id={props.match.params.id}
              {...props}
              {...routeProps}
            />
          )}
        />
        <GatekeeperRoute
          condition="emails"
          path="/emails/:id"
          render={(props) => (
            <EmailsDetails
              id={props.match.params.id}
              updateKey={props.match.params.id}
              {...props}
              {...routeProps}
            />
          )}
        />
        <Route
          exact
          path="/my-account"
          render={() => (
            <MyAccount product={product} subscription={subscription} />
          )}
        />
        <Route
          path="/my-account/profile"
          render={() => <MyAccount.Profile />}
        />
        <Route
          path="/my-account/team"
          render={() => <MyAccount.Team account={account} />}
        />
        <Route
          path="/my-account/billing"
          render={() => (
            <MyAccount.Billing account={account} subscription={subscription} />
          )}
        />
        <Route
          path="/my-account/plans"
          render={() => (
            <MyAccount.Plans account={account} subscription={subscription} />
          )}
        />
        <Route
          component={SherlockSettingsOwner}
          exact
          path="/sherlock-settings/owners"
        />
        <Route
          component={SherlockSettingsDataTypes}
          exact
          path="/sherlock-settings/data-types"
        />
        <Route
          component={SherlockSettingsAccount}
          exact
          path="/sherlock-settings/accounts"
        />
        <Route path="*" component={FourOhFour} />
      </Switch>
    );
  }
}

const GatekeeperRoute = ({ condition, redirect = '/', ...props }) => {
  const user = React.useContext(UserContext);
  let result;
  if (typeof condition === 'function') {
    result = condition(user.features);
  } else {
    result = user.features[condition];
  }
  if (!result) return <Redirect to={redirect} />;
  return <Route {...props} />;
};

export default Router;
