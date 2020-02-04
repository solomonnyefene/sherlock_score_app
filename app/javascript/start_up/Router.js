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
import Workflows from 'features/workflows/containers/index';
import WorkflowDetails from 'features/workflows/containers/show/details';
import EmailsIndex from 'features/emails/containers/index';
import EmailAssignments from 'features/emails/containers/settings/owner_assingment';
import EmailModules from 'features/emails/containers/settings/email_modules';
import EmailsDetails from 'features/emails/containers/show/details';
import EmailModuleDetail from 'features/emails/components/settings/module/details';
import Score from 'features/score/containers/index';
import {
  ConfigureDestination,
  ConnectDestination,
  Destinations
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
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@observer
class Router extends Component {
  static propTypes = {
    product: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired
  };

  render() {
    const {
      product,
      subscription,
      account,
      scoresStore: {
        currentScoreId: scoreId,
        currentScore: { lookback }
      }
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
          render={props => (
            <EditScore id={props.match.params.id} product={product} />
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
          render={props => (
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
          render={props => (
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
          render={props => (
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
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  <Destinations
                    hasGmailConnection={user.features.gmail_connection}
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
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  <ConfigureDestination
                    hasGmailConnection={user.features.gmail_connection}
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
          render={props => <ActivationDetails {...props} {...routeProps} />}
        />
        <UserContext.Consumer>
          {({ features }) =>
            features.workflows && (
              <>
                <Route
                  exact
                  path="/workflows"
                  render={props => <Workflows {...routeProps} {...props} />}
                />
                <Route
                  path="/workflows/:id"
                  render={props => (
                    <WorkflowDetails
                      id={props.match.params.id}
                      updateKey={props.match.params.id}
                      {...routeProps}
                      {...props}
                    />
                  )}
                />
              </>
            )
          }
        </UserContext.Consumer>
        <UserContext.Consumer>
          {({ features }) =>
            !features.workflows && (
              <>
                <Route
                  exact
                  path="/alerts"
                  render={() => <Alerts {...routeProps} />}
                />
                <Route
                  path="/alerts/:id"
                  render={props => (
                    <AlertDetails
                      id={props.match.params.id}
                      updateKey={props.match.params.id}
                      {...props}
                      {...routeProps}
                    />
                  )}
                />
                <Route
                  path="/alerts/:id/edit"
                  render={props => (
                    <AlertDetails
                      id={props.match.params.id}
                      updateKey={props.match.params.id}
                      {...props}
                      {...routeProps}
                    />
                  )}
                />
              </>
            )
          }
        </UserContext.Consumer>
        <Route
          exact
          path="/emails"
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  user.features.emails && (
                    <EmailsIndex {...props} {...routeProps} />
                  )
                );
              }}
            </UserContext.Consumer>
          )}
        />
        <Route
          path="/emails/settings/assignment"
          exact
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  user.features.emails && (
                    <EmailAssignments {...routeProps} {...props} />
                  )
                );
              }}
            </UserContext.Consumer>
          )}
        />
        <Route
          path="/emails/settings/modules"
          exact
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  user.features.emails && (
                    <EmailModules {...routeProps} {...props} />
                  )
                );
              }}
            </UserContext.Consumer>
          )}
        />
        <Route
          path="/emails/settings/modules/:id"
          exact
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  user.features.emails && (
                    <EmailModuleDetail
                      id={props.match.params.id}
                      {...routeProps}
                      {...props}
                    />
                  )
                );
              }}
            </UserContext.Consumer>
          )}
        />
        <Route
          path="/emails/:id"
          render={props => (
            <UserContext.Consumer>
              {user => {
                return (
                  user.features.emails && (
                    <EmailsDetails
                      id={props.match.params.id}
                      updateKey={props.match.params.id}
                      {...props}
                      {...routeProps}
                    />
                  )
                );
              }}
            </UserContext.Consumer>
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
        {/* TODO: Make page */}
        <Route path="*" component={() => <div>Page not found</div>} />
      </Switch>
    );
  }
}

export default Router;
