import PropTypes from 'prop-types';
import $ from 'jquery';
import React, { Component } from 'react';
import { StripeProvider } from 'react-stripe-elements';
import {
  BrowserRouter as Router,
  IndexRoute,
  Route,
  Link,
  Switch
} from 'react-router-dom';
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
import EditSegment from 'segments/edit';
import Score from 'score';
import Settings from '../settings';
import MyAccount from '../my_account';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import Header from './layout/header';
import Footer from './layout/footer';
import Test from 'test';
import Filters from 'models/filters';
import Paywall from 'views/paywall';
import Blank from './blank'

const Home = () => (
  <div>
    <h2>Home</h2>
  </div>
)

class App extends Component {
  static propTypes = {
    user: PropTypes.object,
    account: PropTypes.object,
    product: PropTypes.object,
    subscription: PropTypes.object,
    stripeApiKey: PropTypes.string.isRequired,
    lastExport: PropTypes.string.isRequired
  };

  state = {
    stripe: null
  };

  getChildContext () {
    const { product, user, account, subscription } = this.props;

    return { product, user, account, subscription };
  }

  componentWillMount() {
    this._focusStack = new FocusStack();
  }

  componentDidMount () {
    const { stripeApiKey } = this.props;

    if (window.Stripe) {
      this._setStripe();
    } else {
      document.querySelector('#stripe-js').addEventListener('load', () => this._setStripe());
    }
  }

  _setStripe () {
    const { stripeApiKey } = this.props;
    const stripe = window.Stripe(stripeApiKey);

    this.setState({ stripe });
  }

  _renderApp() {
    const { lastExport, account, product, subscription: { paywalled } } = this.props;
    const routeProps = { product };

    if (!lastExport) {
      return <Blank />
    }

    if (paywalled) {
      return <Paywall />;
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
              <Route path="/user/:userId" render={props => <UserDetails updateKey={props.match.params.userId} {...props} {...routeProps} />} />
              <Route path="/account-overview" render={() => <Accounts {...routeProps} />} />
              <Route path="/account/:groupId" render={props => <AccountDetails updateKey={props.match.params.groupId} {...props} {...routeProps} />}/>
              <Route exact path="/activity" render={() => <Activity product={product} />} />
              <Route exact path="/activity/:id" render={props => <ActivityDetails id={props.match.params.id} product={product} />} />
              <Route exact path="/segments/new" render={() => <NewSegment product={product} />} />
              <Route
                exact
                path="/segments/:id/edit"
                render={props => (
                  <EditSegment
                    product={product}
                    id={props.match.params.id}
                  />
                )}
              />
              <Route exact path="/segments" render={() => <SegmentsOverview product={product} />} />
              <Route exact path="/segments/least-engaged" render={props => <SegmentsDetail id={3} segmentType="default" {...routeProps} />} />
              <Route exact path="/segments/passive" render={props => <SegmentsDetail id={2} segmentType="default" {...routeProps} />} />
              <Route exact path="/segments/engaged" render={props => <SegmentsDetail id={1} segmentType="default" {...routeProps} />} />
              <Route exact path="/segments/most-engaged" render={props => <SegmentsDetail id={0} segmentType="default" {...routeProps} />} />
              <Route exact path="/segments/trending-power-users-🔥" render={props => <SegmentsDetail id={4} segmentType="default" {...routeProps} />} />
              <Route exact path="/segments/trending-not-so-power-users-❄️" render={props => <SegmentsDetail id={5} segmentType="default" {...routeProps} />} />
              <Route exact path="/segments/:bucket" render={props => <SegmentsDetail id={props.match.params.bucket} segmentType="custom" {...props} {...routeProps} />} />
              <Route path="/score" component={Score} />
              <Route exact path="/destinations" render={props => <Destinations {...props} {...routeProps} />} />
              <Route exact path="/destinations/:provider/connect" component={ConnectDestination} />
              <Route exact path="/destinations/:provider/configure" render={props => <ConfigureDestination {...props} {...routeProps} />} />
              <Route path="/preview" component={({ location: { state: { filter = {} } } }) =>
                <Preview product={product} filter={Filters.parse(filter, product)} />
              } />
              <Route path="/test" component={Test} />
              <Route path="/settings" component={() => <Settings product={product} />} />
              <Route path="/my-account" component={() => <MyAccount product={product} />} />
            </Switch>
          </main>
          <Footer />
        </div>
      </Router>
    );
  }

  render() {
    const { stripe } = this.state;

    return (
      <StripeProvider stripe={stripe}>
        {this._renderApp()}
      </StripeProvider>
    );
  }
}

App.childContextTypes = {
  product: PropTypes.object,
  user: PropTypes.object,
  account: PropTypes.object,
  subscription: PropTypes.object
};

export default App
