import React from 'react'
import ReactDOM from 'react-dom';
import {
  BrowserRouter as Router,
  IndexRoute,
  Route,
  Link
} from 'react-router-dom';

import Dashboard from 'dashboard';
import People from 'people';
import PersonDetails from 'people/details';
import Accounts from 'accounts';
import AccountDetails from 'accounts/details';
import Activity from 'activity';
import SegmentsOverview from 'segments/overview';
import SegmentsDetail from 'segments/detail';
import Score from 'score';
import Destinations from 'destinations';
import ConnectDestination from 'destinations/connect';
import ConfigureDestination from 'destinations/configure';
import Header from '../components/layout/header';
import Footer from '../components/layout/footer';
import Test from 'test';

const Home = () => (
  <div>
    <h2>Home</h2>
  </div>
)

const App = () => (
  <Router>
    <div>
      <Header />

      <main>
        <Route exact path="/" component={Home} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/people" component={People} />
        <Route path="/person/:email" component={PersonDetails} />
        <Route path="/account-overview" component={Accounts} />
        <Route path="/account/:company" component={AccountDetails} />
        <Route path="/activity" component={Activity} />
        <Route exact path="/segments" component={SegmentsOverview} />
        <Route exact path="/segments/:segmentId" component={SegmentsDetail} />
        <Route path="/score" component={Score} />
        <Route exact path="/destinations" component={Destinations} />
        <Route exact path="/destinations/:integrationId/connect" component={ConnectDestination} />
        <Route exact path="/destinations/:integrationId/configure" component={ConfigureDestination} />
        <Route path="/test" component={Test} />
      </main>

      <Footer />
    </div>
  </Router>
)

document.addEventListener('DOMContentLoaded', () => {
  ReactDOM.render(
    <App />,
    document.querySelector('body').appendChild(document.createElement('div')),
  );
});
