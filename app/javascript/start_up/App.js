import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import FocusStack from 'focus_stack/focus_stack';
import Header from 'components/layout/header';
import Footer from 'components/layout/footer';
import Paywall from 'views/paywall';
import Blank from 'components/blank'
import { SessionContext } from 'context'; // TODO: Remove/bootstrap score
import { injectStores } from 'lib/stores';
import ScoreStatus from 'components/score_status';
import NewScore from 'features/score/containers/new';

import Router from './Router';

const stores = {
  currentProductStore: 'currentProductStore',
  scoresStore: 'scoresStore'
};

@withRouter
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
    history: PropTypes.object.isRequired,
  };

  static childContextTypes = {
    lastExport: PropTypes.string,
    product: PropTypes.object,
  };

  getChildContext () {
    const { lastExport, product } = this.props;

    return { lastExport, product };
  }

  componentWillMount () {
    const { scores, scoresStore, product, currentProductStore, history } = this.props;

    this._focusStack = new FocusStack();
    currentProductStore.id = product.id;
    scoresStore.scores.replace(scores);

    if (scores.length) {
      const [, id,] = history.location.pathname.match(/^\/scores\/(\d+)/) || [];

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
      <div>
        <Header product={product} />
        <ScoreStatus />
        <main>
          <Router product={product} />
        </main>
        <Footer />
      </div>
    );
  }
}

export default App
