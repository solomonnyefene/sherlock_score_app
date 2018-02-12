import PropTypes from 'prop-types';
import $ from 'jquery';
import React, { Component } from 'react';
import {
  BrowserRouter as Router,
  IndexRoute,
  Route,
  Link,
  Switch
} from 'react-router-dom'
import FocusStack, { ROUTE_CHANGE } from 'focus_stack/focus_stack';
import Dashboard from '../dashboard';
import Preview from '../preview';
import Users from '../users';
import UserDetails from 'users/details';
import Accounts from 'accounts';
import AccountDetails from 'accounts/details';
import Activity from '../activity';
import ActivityDetails from '../activity/details';
import SegmentsOverview from '../segments/overview';
import SegmentsDetail from 'segments/detail';
import NewSegment from 'segments/new';
import Score from 'score';
import Settings from '../settings';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import Header from './layout/header';
import Footer from './layout/footer';
import Test from 'test';

import withStore from 'higher_orders/with_store';
import appStore from 'modules/store';
import authMount from 'modules/auth/mount';
import accountMount from 'modules/account/mount';
import productMount from 'modules/product/mount';
import Filters from 'models/filters';

const Home = () => (
  <div>
    <h2>Home</h2>
  </div>
)

class App extends Component {
  /**
   * Init any app-level modules we need here. Most of these modules
   * listen to each other and/or do some things in the constructor.
   */
  componentWillMount() {
    authMount()
    accountMount()
    productMount()
    this._focusStack = new FocusStack();
  }

  getChildContext() {
    const { product } = this.props;

    return { product };
  }

  render() {
    const { product } = this.props;
    const routeProps = {
      product,
      store: this.props.appStoreData,
      hub: appStore.getEventHub(),
    }

    /**
     * See https://github.com/ReactTraining/react-router/blob/master/packages/react-router/docs/api/Route.md#route-render-methods
     * to understand why you should use "render" prop instead of "component".
     */
    return (
      <Router onChange={() => $(window).trigger(ROUTE_CHANGE)}>
        <div>
          <Header product={product} />
          <main>
            <Switch>
              <Route exact path="/" component={Home} />
              <Route path="/dashboard" component={() => <Dashboard product={product} />} />
              <Route path="/users" render={() => <Users product={product} />} />
              <Route path="/user/:userId" render={props => <UserDetails {...props} {...routeProps} />} />
              <Route path="/account-overview" component={Accounts} />
              <Route path="/account/:company" component={AccountDetails} />
              <Route exact path="/activity" render={() => <Activity product={product} />} />
              <Route exact path="/activity/:id" render={props => <ActivityDetails id={props.match.params.id} product={product} />} />
              <Route exact path="/segments/new" render={() => <NewSegment product={product} />} />
              <Route exact path="/segments" render={() => <SegmentsOverview product={product} />} />
              <Route exact path="/segments/:bucket" render={props => <SegmentsDetail bucket={
                props.match.params.bucket} {...routeProps} />} />
              <Route path="/score" component={Score} />
              <Route exact path="/destinations" render={props => <Destinations {...props} {...routeProps} />} />
              <Route exact path="/destinations/:provider/connect" component={ConnectDestination} />
              <Route exact path="/destinations/:provider/configure" render={props => <ConfigureDestination {...props} {...routeProps} />} />
              <Route path="/preview" component={({ location: { state: { filter = {} } } }) =>
                <Preview product={product} filter={Filters.parse(filter, product)} />
              } />
              <Route path="/test" component={Test} />
              <Route path="/settings" component={() => <Settings product={product} />} />
            </Switch>
          </main>
          <Footer />
        </div>
      </Router>
    )
  }
}

App.childContextTypes = {
  product: PropTypes.object
};

export default withStore({
  appStore
})(App)
