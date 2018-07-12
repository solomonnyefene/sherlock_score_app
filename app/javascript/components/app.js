import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { StripeProvider } from 'react-stripe-elements';
import {
  BrowserRouter as Router,
  Route,
  Switch,
  withRouter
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
import NewScore from 'score/new';
import EditScore from 'score/edit'
import Settings from '../settings';
import MyAccount from '../my_account';
import { Destinations, ConnectDestination, ConfigureDestination } from 'routes/destinations';
import Header from './layout/header';
import Footer from './layout/footer';
import Test from 'test';
import Filters from 'models/filters';
import Paywall from 'views/paywall';
import Blank from './blank'
import { withApollo, graphql } from 'react-apollo'
import gql from 'graphql-tag'
import { SessionContext } from 'context'
import ConfigureScore from 'components/configure_score';

const QUERY = gql`
query App {
  viewer {
    email,
    accounts {
      products {
        scores {
          id
          name
          lookback
          lastExport: last_export
          event_weights {
            id
            name
            weight
          }
        }
      }
    }
  }
}
`

@withRouter
@withApollo
@graphql(QUERY, {
  options: props => ({
    skip: props.subscription.paywalled,
    fetchPolicy: 'cache-and-network'
  })
})
class App extends Component {
  static propTypes = {
    user: PropTypes.object,
    account: PropTypes.object,
    product: PropTypes.object,
    subscription: PropTypes.object,
    stripeApiKey: PropTypes.string.isRequired,
    lastExport: PropTypes.string
  };

  static childContextTypes = {
    product: PropTypes.object,
    user: PropTypes.object,
    account: PropTypes.object,
    subscription: PropTypes.object
  }

  constructor(props) {
    super(props)
    this.state = {
      stripe: null,
      score: null,
      setScore: this.setScore
    }
  }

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

  componentDidUpdate(prevProps) {
    const { data, subscription } = this.props
    if (subscription.paywalled) {
      return
    }

    const { error, networkStatus, viewer } = data
    switch (networkStatus) {
      case 7:
        const scores = viewer.accounts[0].products[0].scores
        if (!this.state.score && scores.length != 0) {
          this.setScore(scores[0])
        }
        return
      case 8:
        console.error('[App], ', error.message)
        return
      default:
    }
  }

  setScore = score => {
    const hasPrevScore = !!this.state.score
    this.setState({ score }, () => {
      if(hasPrevScore) {
        this.props.client.resetStore()
        this.props.history.push('/dashboard')
      }
    })
    console.log(`Score #${score.id} set for session.`)
  }

  _setStripe () {
    const { stripeApiKey } = this.props;
    const stripe = window.Stripe(stripeApiKey);

    this.setState({ stripe });
  }

  _renderApp() {
    const { score } = this.state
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
    const hasScoreEventWeights = score && score.event_weights.length !== 0
    const isConfiguringScore = window.location.pathname.startsWith("/scores")
    return (
      <SessionContext.Provider value={this.state}>
        <div>
          { (score && !isConfiguringScore) && <Header product={product} /> }
          <main>
            { ((!score || !hasScoreEventWeights) && !isConfiguringScore) ?
              <ConfigureScore score={score} /> :
              <Switch>
                <Route path="/dashboard" component={() => <Dashboard product={product} />} />
                <Route path="/users" render={() => <Users product={product} />} />
                <Route path="/user/:id" render={props => <UserDetails id={props.match.params.id} updateKey={props.match.params.id} {...props} {...routeProps} />} />
                <Route path="/account-overview" render={() => <Accounts {...routeProps} />} />
                <Route path="/account/:groupId" render={props => <AccountDetails id={props.match.params.groupId} updateKey={props.match.params.groupId} {...props} {...routeProps} />}/>
                <Route exact path="/activity" render={() => <Activity product={product} />} />
                <Route exact path="/activity/:id" render={props => <ActivityDetails id={props.match.params.id} product={product} />} />
                <Route exact path="/segments/new" render={() => <NewSegment product={product} />} />
                <Route exact path="/segments/accounts" render={() => <SegmentsOverview scope="accounts" product={product} />} />
                <Route exact path="/segments/users" render={() => <SegmentsOverview scope="users" product={product} />} />
                <Route exact path="/segments/:bucket" render={props => <SegmentsDetail id={props.match.params.bucket} segmentType="custom" {...props} {...routeProps} />} />
                <Route exact path="/scores/new" render={() => <NewScore product={product} />} />
                <Route exact path="/scores/:id" render={props => <EditScore id={props.match.params.id} product={product} />} />
                <Route exact path="/destinations" render={props => <Destinations {...props} {...routeProps} />} />
                <Route exact path="/destinations/:provider/connect" component={ConnectDestination} />
                <Route exact path="/destinations/:provider/configure" render={props => <ConfigureDestination {...props} {...routeProps} />} />
                <Route path="/preview" component={({ location: { state: { filter = {} } } }) =>
                  <Preview product={product} filter={Filters.parse(filter, product)} />
                } />
                <Route path="/test" component={Test} />
                <Route path="/settings" component={() => <Settings product={product} />} />
                <Route path="/my-account" component={() => <MyAccount product={product} />} />
              </Switch> }
          </main>
          <Footer />
        </div>
      </SessionContext.Provider>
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
