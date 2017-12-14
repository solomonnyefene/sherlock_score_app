import React, { Component } from 'react'
import {
  BrowserRouter as Router,
  IndexRoute,
  Route,
  Link
} from 'react-router-dom'
import Dashboard from '../controllers/dashboard';
import People from '../controllers/people';
import PersonDetails from 'people/details';
import Accounts from 'accounts';
import AccountDetails from 'accounts/details';
import Activity from '../controllers/activity';
import SegmentsOverview from '../controllers/segments_overview';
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

import RouteHelper from './route_helper'

const Home = () => (
  <div>
    <h2>Home</h2>
  </div>
)

const ROUTES = [
  {
    path: '/dashboard',
    exact: true,
    component: Home
  },
  {
    path: '/people',
    exact: true,
    component: 'controllers/people'
  }
]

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

  render() {
    const { product } = this.props;
    const routeProps = {
      product,
      store: this.props.appStoreData,
      hub: appStore.getEventHub(),
    }

    return (
      <Router>
        <div>
          <Header />
          <main>
            <Route exact path="/" component={Home} />
            <Route exact path="/homie" render={props => <RouteHelper component={Home} preloaders={['getEvents']} {...props} {...routeProps}  />} />
            <Route path="/dashboard" component={() => <Dashboard product={product} />} />
            <Route path="/people" component={() => <People product={product} />} />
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

export default withStore({
  appStore
})(App)
