import React from 'react'
import ReactDOM from 'react-dom';
import {
  BrowserRouter as Router,
  Route,
  Link
} from 'react-router-dom';
import Dashboard from 'dashboard';
import People from 'people';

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
      <header className="app">
        <nav className="primary">
          <ul>
            <li className="logo"><Link to="/">logo</Link></li>

            <li className="settings"><Link to="/settings">Company</Link></li>
            <li className="sources"><Link to="/sources">Sources</Link></li>
          </ul>
        </nav>
        <nav className="secondary">
          <ul>
            <li className="score"><Link to="/score">score</Link></li>
            <li className="dashboard"><Link to="/dashboard">Dashboard</Link></li>
            <li className="people"><Link to="/people">People</Link></li>
            <li className="activity"><Link to="/activity">Activity</Link></li>
            <li className="segmentation"><Link to="/segmentation">Segmentation</Link></li>
            <li className="populations"><Link to="/populations">Populations</Link></li>

            <li className="search"><Link to="/search">search</Link></li>
          </ul>
        </nav>
      </header>

      <Route exact path="/" component={Home}/>
      <Route path="/about" component={About}/>
      <Route path="/topics" component={Topics}/>
      <Route path="/dashboard" component={Dashboard}/>
      <Route path="/people" component={People}/>
    </div>
  </Router>
)

document.addEventListener('DOMContentLoaded', () => {
  ReactDOM.render(
    <App />,
    document.querySelector('main').appendChild(document.createElement('div')),
  );
});
