import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Route, Switch, Redirect, withRouter } from 'react-router-dom';
import Dashboard from 'features/dashboard/containers/dashboard';
import Users from 'features/users/containers/index';
import UserDetails from 'features/users/containers/show/details';
import Accounts from 'features/accounts/containers/index';
import AccountDetails from 'features/accounts/containers/show/details';
import Alerts from 'features/alerts/containers/index';
import AlertDetails from 'features/alerts/containers/show/details';
import Activation from 'features/activation/containers/index';
import Activity from 'features/activity/containers/index';
import ActivityDetails from 'features/activity/containers/show/index';
import NewScore from 'features/score/containers/new';
import EditScore from 'features/score/containers/edit';
import Settings from 'settings';
import MyAccount from 'my_account';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import { injectStores } from 'lib/stores';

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

  render () {
    const { product, scoresStore } = this.props; // TODO: pull product from store
    const routeProps = { product };
    const scoreId = scoresStore.currentScoreId;

    // TODO: Group routes
    return (
      <Switch>
        <Route
          exact
          path="/scores/new"
          render={() => <NewScore product={product} />}
        />
        <Route
          exact
          path="/scores/:id/edit"
          render={props => (
            <EditScore
              id={props.match.params.id}
              product={product}
            />
          )}
        />
        <Redirect
          from='/dashboard'
          to={`/scores/${scoresStore.currentScoreId}/dashboard`}
        />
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
          render={() => (
            <Activation
              scope="user"
              {...routeProps}
            />
          )}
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
          render={() => (
            <Activation
              scope="group"
              {...routeProps}
            />
          )}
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
          path="/scores/:id/activity"
          render={() => <Activity product={product} />}
        />
        <Route
          exact
          path="/scores/:scoreId/activity/:id"
          render={props => (
            <ActivityDetails
              id={props.match.params.id}
              product={product}
              lookback={scoresStore.currentScore.lookback}
            />
          )}
        />
        <Route
          exact
          path="/scores/:id/destinations"
          render={props => <Destinations {...props} {...routeProps} />}
        />
        <Route
          exact
          path="/scores/:id/destinations/:provider/connect"
          component={ConnectDestination}
        />
        <Route
          exact
          path="/scores/:id/destinations/:provider/configure"
          render={props => <ConfigureDestination {...props} {...routeProps} />}
        />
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
        <Route
          path="/settings"
          component={() => <Settings product={product} />}
        />
        <Route
          path="/my-account"
          component={() => <MyAccount product={product} />}
        />
        {/* TODO: Make page */}
        <Route path="*" component={()=> <div>Page not found</div>} />
      </Switch>
    );
  }
}

export default Router;
