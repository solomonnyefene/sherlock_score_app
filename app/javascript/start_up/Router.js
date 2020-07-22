import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Route, Switch, Redirect, withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import AccountDetails from 'features/accounts/containers/show/details';
import Accounts from 'features/accounts/containers/index';
import Activation from 'features/activation/containers/index';
import Events from 'features/activity/containers/index';
import ActivityDetails from 'features/activity/containers/show/index';
import ActivationDetails from 'features/activation/containers/index/activation_details.js';
import AlertDetails from 'features/alerts/containers/show/details';
import Alerts from 'features/alerts/containers/index';
import Actions from 'features/actions/containers/index';
import ActionDetails from 'features/actions/containers/show/details';
import BetaActions from 'features/actions-beta/containers/index';
import BetaActionDetails from 'features/actions-beta/containers/show/details';
import EmailsIndex from 'features/emails/components/index';
import EmailInsights from '../components/email_insights';
import EmailSignatures from '../components/email_signatures';
import EmailModules from '../components/email_dynamic_modules';
import EmailModule from '../components/email_module';
import EmailsDetails from '../components/email_details';
import Score from 'features/score/containers/index';
import SherlockSettingsAccount from '../components/sherlock_settings_account';
import SherlockSettingsOwner from '../components/sherlock_settings_owner';
import {
  ConfigureDestination,
  ConnectDestination,
  Destinations,
} from 'routes/destinations';
import Dashboard from 'features/dashboard/containers/dashboard';
import EditScore from 'features/score/containers/edit';
import MyAccount from 'my_account';
import NewScore from 'features/score/containers/new';
import UserDetails from 'features/users/containers/show/details';
import Users from 'features/users/containers/index';
import { injectStores } from 'lib/stores';
import { UserContext } from '../lib/context';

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
          exact
          path="/scores/:id/destinations/:provider"
          render={(props) => (
            <UserContext.Consumer>
              {({ features }) => {
                return (
                  <ConfigureDestination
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
          path="/scores/:id/activation"
          render={(props) => <ActivationDetails {...props} {...routeProps} />}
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
          condition="workflows_beta"
          exact
          path="/beta/actions"
          redirect="/actions"
          render={(props) => <BetaActions {...routeProps} {...props} />}
        />
        <GatekeeperRoute
          condition="workflows_beta"
          path="/beta/actions/:id"
          redirect="/actions/:id"
          render={(props) => (
            <BetaActionDetails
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
        <GatekeeperRoute
          component={SherlockSettingsOwner}
          condition="account_owner"
          exact
          path="/sherlock-settings/owners"
        />
        <GatekeeperRoute
          component={SherlockSettingsAccount}
          condition="account_owner"
          exact
          path="/sherlock-settings/accounts"
        />
        {/* TODO: Make page */}
        <Route path="*" component={() => <div>Page not found</div>} />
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
