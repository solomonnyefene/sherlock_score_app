import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Route, Switch, Redirect, withRouter } from 'react-router-dom';
import Dashboard from 'features/dashboard/containers/dashboard';
import Preview from 'preview';
import Users from 'users';
import UserDetails from 'users/details';
import Accounts from 'accounts';
import AccountDetails from 'accounts/details';
import Activity from 'activity';
import ActivityDetails from 'activity/details';
import SegmentsIndex from 'features/segments/containers/index/index';
import SegmentsShow from 'features/segments/containers/show/show';
import SegmentsOverview from 'segments/overview';
import SegmentsDetail from 'segments/detail';
import NewSegment from 'segments/new';
import EditScore from 'features/score/containers/edit';
import NewScore from 'features/score/containers/new';
import Settings from 'settings';
import MyAccount from 'my_account';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import Test from 'test';
import Filters from 'models/filters';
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
              id={parseInt(props.match.params.id, 10)}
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
          render={() => <Dashboard />}
        />
        <Route
          exact
          path="/scores/:id/users"
          render={() => <Users product={product} />}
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
            />
          )}
        />
        <Route
          exact
          path="/scores/:id/segments/new"
          render={() => <NewSegment product={product} />}
        />
        <Route
          exact
          path="/scores/:id/segments/accounts"
          render={() => (
            <SegmentsOverview scope="accounts" product={product} />
          )}
        />
        <Route
          exact
          path="/scores/:id/segments/users"
          render={() => <SegmentsOverview scope="users" product={product} />}
        />
        <Route
          exact
          path="/scores/:id/user_segments"
          render={() => <SegmentsIndex scope="user" />}
        />
        <Route
          exact
          path="/scores/:id/account_segments"
          render={() => <SegmentsIndex scope="account" />}
        />
        <Route
          exact
          path="/scores/:scoreId/segments/:id"
          render={props => <SegmentsShow id={props.match.params.id} />}
        />
        <Route
          exact
          path="/scores/:id/segments/:bucket"
          render={props => <SegmentsDetail id={props.match.params.bucket} segmentType="custom" {...props} {...routeProps} />}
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
          path="/preview"
          component={({ location: { state: { filter = {} } } }) =>
            <Preview product={product} filter={Filters.parse(filter, product)} />
          }
        />
        <Route
          path="/test"
          component={Test}
        />
        <Route
          path="/settings"
          component={() => <Settings product={product} />}
        />
        <Route
          path="/my-account"
          component={() => <MyAccount product={product} />}
        />
      </Switch>
    );
  }
}

export default Router;
