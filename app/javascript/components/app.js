import PropTypes from 'prop-types';
import React, { Component } from 'react';
import {
  BrowserRouter as Router,
  IndexRoute,
  Route,
  Link
} from 'react-router-dom'
import Dashboard from '../dashboard';
import People from '../people';
import PersonDetails from 'people/details';
import Accounts from 'accounts';
import AccountDetails from 'accounts/details';
import Activity from '../activity';
import SegmentsOverview from '../segments/overview';
import SegmentsDetail from 'segments/detail';
import Score from 'score';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import Header from './layout/header';
import Footer from './layout/footer';
import Test from 'test';

import withStore from 'higher_orders/with_store';
import appStore from 'modules/store';
import authMount from 'modules/auth/mount';
import accountMount from 'modules/account/mount';
import productMount from 'modules/product/mount';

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
      <Router>
        <div>
          <Header />
          <main>
            <Route exact path="/" component={Home} />
            <Route path="/dashboard" component={() => <Dashboard product={product} />} />
            <Route path="/people" render={props => <People product={product} />} />
            <Route path="/person/:email" render={props => <PersonDetails {...props} {...routeProps} />} />
            <Route path="/account-overview" component={Accounts} />
            <Route path="/account/:company" component={AccountDetails} />
            <Route path="/activity" component={() => <Activity product={product} />} />
            <Route exact path="/segments" component={() => <SegmentsOverview product={product} />} />
            <Route exact path="/quantiles/:quantile" render={props => <SegmentsDetail {...props} {...routeProps} />} />
            <Route exact path="/segments/:segmentId" component={SegmentsDetail} />
            <Route path="/score" component={Score} />
            <Route exact path="/destinations" render={props => <Destinations {...props} {...routeProps} />} />
            <Route exact path="/destinations/:provider/connect" component={ConnectDestination} />
            <Route exact path="/destinations/:provider/configure" render={props => <ConfigureDestination {...props} {...routeProps} />} />
            <Route path="/test" component={Test} />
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
