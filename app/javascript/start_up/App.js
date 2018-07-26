import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { BrowserRouter } from 'react-router-dom'
import FocusStack, { ROUTE_CHANGE } from 'focus_stack/focus_stack';
import Header from 'components/layout/header';
import Footer from 'components/layout/footer';
import Paywall from 'views/paywall';
import Blank from 'components/blank'
import { SessionContext } from 'context'; // TODO: Remove/bootstrap score
import { injectStores } from 'lib/stores';

import Router from './Router';

const stores = {
  currentProductStore: 'currentProductStore',
  scoresStore: 'scoresStore'
};

@injectStores(stores)
class App extends Component {
  static propTypes = {
    user: PropTypes.object,
    account: PropTypes.object,
    product: PropTypes.object,
    subscription: PropTypes.object,
    lastExport: PropTypes.string
  };

  componentWillMount () {
    const { scores, scoresStore, product, currentProductStore } = this.props;

    this._focusStack = new FocusStack();
    currentProductStore.id = product.id;
    scoresStore.scores.replace(scores);

    if (scores.length) {
      scoresStore.currentScoreId = scores[0].id;
    }
  }

  render () {
    const {
      lastExport, account, product, subscription: { paywalled }, scoresStore
    } = this.props;
    const routeProps = { product };
    const score = scoresStore.scores.items[0];

    if (paywalled) {
      return <Paywall />;
    }
    if (!scoresStore.scores.items.length) {
      return <NewScore product={product} />;
    }
    if (!lastExport) {
      return <Blank />
    }

    /**
     * See https://github.com/ReactTraining/react-router/blob/master/packages/react-router/docs/api/Route.md#route-render-methods
     * to understand why you should use "render" prop instead of "component".
    */
    // const hasScoreEventWeights = score && score.event_weights.length !== 0
    // const isConfiguringScore = window.location.pathname.startsWith("/scores")
    return (
      <BrowserRouter onChange={() => $(window).trigger(ROUTE_CHANGE)}>
        <SessionContext.Provider value={{ score }}>
          <div>
            <Header product={product} />
            <main>
              <Router product={product} />
            </main>
            <Footer />
          </div>
        </SessionContext.Provider>
      </BrowserRouter>
    );
  }
}

export default App
