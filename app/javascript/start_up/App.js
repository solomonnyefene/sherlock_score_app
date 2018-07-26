import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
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
@observer
class App extends Component {
  static propTypes = {
    user: PropTypes.object,
    account: PropTypes.object,
    product: PropTypes.object,
    subscription: PropTypes.object,
    lastExport: PropTypes.string,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static childContextTypes = {
    lastExport: PropTypes.string,
  };

  getChildContext () {
    const { lastExport } = this.props;

    return { lastExport };
  }

  componentWillMount () {
    const { scores, scoresStore, product, currentProductStore } = this.props;

    this._focusStack = new FocusStack();
    currentProductStore.id = product.id;
    scoresStore.scores.replace(scores);

    if (scores.length) {
      const [, id,] = window.location.pathname.match(/^\/scores\/(\d+)/) || [];

      scoresStore.currentScoreId = parseInt(id, 10) || scores[0].id;
    }
  }

  render () {
    const {
      lastExport, account, product, subscription: { paywalled }, scoresStore
    } = this.props;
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
