import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Route, Switch } from 'react-router-dom';
import Dashboard from 'dashboard';
import Preview from 'preview';
import Users from 'users';
import UserDetails from 'users/details';
import Accounts from 'accounts';
import AccountDetails from 'accounts/details';
import Activity from 'activity';
import ActivityDetails from 'activity/details';
import SegmentsOverview from 'segments/overview';
import SegmentsDetail from 'segments/detail';
import NewSegment from 'segments/new';
import NewScore from 'score/new';
import EditScore from 'score/edit'
import Settings from 'settings';
import MyAccount from 'my_account';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import Test from 'test';
import Filters from 'models/filters';

// injectScoreStore pass to URLS
class Router extends Component {
  static propTypes = {
    product: PropTypes.object,
  };

  render () {
    const { product } = this.props; // TODO: pull from store
    const routeProps = { product };

    // TODO: Group routes!!!
    return (
      <Switch>
        <Route
          exact
          path="/scores/:id/dashboard"
          component={() => <Dashboard product={product} />}
        />
        <Route // deprecated, do not use
          path="/dashboard"
          component={() => <Dashboard product={product} />}
        />
        <Route
          path="/users"
          render={() => <Users product={product} />}
        />
        <Route
          path="/user/:id"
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
          path="/account-overview"
          render={() => <Accounts {...routeProps} />}
        />
        <Route
          path="/account/:groupId"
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
          path="/activity"
          render={() => <Activity product={product} />}
        />
        <Route
          exact
          path="/activity/:id"
          render={props => (
            <ActivityDetails
              id={props.match.params.id}
              product={product}
            />
          )}
        />
        <Route
          exact
          path="/segments/new"
          render={() => <NewSegment product={product} />}
        />
        <Route
          exact
          path="/segments/accounts"
          render={() => (
            <SegmentsOverview scope="accounts" product={product} />
          )}
        />
        <Route
          exact
          path="/segments/users"
          render={() => <SegmentsOverview scope="users" product={product} />} />
        <Route
          exact
          path="/segments/:bucket"
          render={props => <SegmentsDetail id={props.match.params.bucket} segmentType="custom" {...props} {...routeProps} />} />
        <Route
          exact
          path="/scores/new"
          render={() => <NewScore product={product} />} />
        <Route
          exact
          path="/scores/:id"
          render={props => <EditScore id={props.match.params.id} product={product} />} />
        <Route
          exact
          path="/destinations"
          render={props => <Destinations {...props} {...routeProps} />} />
        <Route
          exact
          path="/destinations/:provider/connect"
          component={ConnectDestination} />
        <Route
          exact
          path="/destinations/:provider/configure"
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
