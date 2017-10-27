import React from 'react'
import ReactDOM from 'react-dom';
import {
  BrowserRouter as Router,
  Route,
  Link
} from 'react-router-dom';
import Dashboard from 'dashboard';

const Home = () => (
  <div>
    <h2>Home</h2>
  </div>
)

const About = () => (
  <div>
    <h2>About</h2>
  </div>
)

const Topic = ({ match }) => (
  <div>
    <h3>{match.params.topicId}</h3>
  </div>
)

const Topics = ({ match }) => (
  <div>
    <h2>Topics</h2>
    <ul>
      <li>
        <Link to={`${match.url}/rendering`}>
          Rendering with React
        </Link>
      </li>
      <li>
        <Link to={`${match.url}/components`}>
          Components
        </Link>
      </li>
      <li>
        <Link to={`${match.url}/props-v-state`}>
          Props v. State
        </Link>
      </li>
    </ul>

    <Route path={`${match.url}/:topicId`} component={Topic}/>
    <Route exact path={match.url} render={() => (
      <h3>Please select a topic.</h3>
    )}/>
  </div>
)

const App = () => (
  <Router>
    <div>
      <header class="app">
        <nav class="primary">
          <ul>
            <li class="logo"><a href="/">logo</a></li>

            <li class="settings"><a href="/settings">Company</a></li>
            <li class="sources"><a href="/sources">Sources</a></li>
          </ul>
        </nav>
        <nav class="secondary">
          <ul>
            <li class="score"><a href="/score">score</a></li>
            <li class="dashboard"><Link to="/dashboard">Dashboard</Link></li>
            <li class="people"><a href="/people">People</a></li>
            <li class="activity"><a href="/activity">Activity</a></li>
            <li class="segmentation"><a href="/segmentation">Segmentation</a></li>
            <li class="populations"><a href="/populations">Populations</a></li>

            <li class="search"><a href="/search">search</a></li>
          </ul>
        </nav>
      </header>

      <Route exact path="/" component={Home}/>
      <Route path="/about" component={About}/>
      <Route path="/topics" component={Topics}/>
      <Route path="/dashboard" component={Dashboard}/>
    </div>
  </Router>
)

document.addEventListener('DOMContentLoaded', () => {
  ReactDOM.render(
    <App />,
    document.querySelector('main').appendChild(document.createElement('div')),
  );
});
