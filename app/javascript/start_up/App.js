import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import './FontAwesome';
import ConnectSegment from 'features/registration/components/connect_segment';
import Footer from 'components/layout/footer';
import Header from 'components/layout/header';
import NewScore from 'features/score/containers/new';
import NoDataYet from 'components/blank';
import Paywall from 'views/paywall';
import Registration from 'features/registration/containers/index';
import Router from './Router';
import LoadingBar from 'features/score/containers/loading_bar';
import { injectStores } from 'lib/stores';

const stores = {
  currentProductStore: 'currentProductStore',
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@observer
class App extends Component {
  static propTypes = {
    account: PropTypes.object,
    hasData: PropTypes.bool,
    history: PropTypes.object.isRequired,
    lastExport: PropTypes.string,
    product: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    subscription: PropTypes.object,
    user: PropTypes.object
  };

  static childContextTypes = {
    account: PropTypes.object, // used on segment overview, TODO: remove
    lastExport: PropTypes.string,
    product: PropTypes.object,
    subscription: PropTypes.object // used on segment overview, TODO: remove
  };

  static defaultProps = {
    hasData: false
  };

  getChildContext() {
    const { lastExport, product } = this.props;
    return { lastExport, product };
  }

  componentWillMount() {
    const {
      currentProductStore,
      history,
      product,
      scores,
      scoresStore
    } = this.props;

    currentProductStore.id = product.id;
    scoresStore.scores.replace(scores);

    if (scores.length) {
      const [, id] = history.location.pathname.match(/^\/scores\/(\d+)/) || [];
      const urlId = parseInt(id, 10);

      if (scores.find(score => score.id === urlId)) {
        scoresStore.currentScoreId = urlId;
      } else {
        const { id: fallbackId } =
          scores.find(score => score.default) || scores[0];
        scoresStore.currentScoreId = fallbackId;
        if (history.location.pathname.startsWith('/score')) {
          history.push(`/scores/${fallbackId}/dashboard`);
        }
      }
    }
  }

  render() {
    const {
      hasData,
      product,
      scoresStore,
      account,
      subscription: { status, paywalled },
      subscription,
      timezones,
      user
    } = this.props;

    const score = scoresStore.currentScore;
    const { user_role } = user;
    const {
      attributes: { km_key, integrated_segment }
    } = product;

    if (paywalled) {
      return <Paywall />;
    }

    if (!status) {
      return <Registration user={user} timezones={timezones} />;
    }

    if (!hasData) {
      return integrated_segment ? (
        <NoDataYet userRole={user_role} />
      ) : (
        <ConnectSegment apiKey={km_key} />
      );
    }

    if (!score) {
      return <NewScore firstScore product={product} />;
    }

    return (
      <div>
        <LoadingBar status={score.isUpdating} />
        <Header
          hasEmail={user.features.emails}
          hasWorkflows={user.features.workflows}
          product={product}
        />
        <main>
          <Router
            product={product}
            subscription={subscription}
            account={account}
          />
        </main>
        <Footer />
      </div>
    );
  }
}

export default App;
