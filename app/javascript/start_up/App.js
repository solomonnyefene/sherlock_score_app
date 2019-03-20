import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import FocusStack from 'focus_stack/focus_stack';
import Header from 'components/layout/header';
import Footer from 'components/layout/footer';
import Paywall from 'views/paywall';
import ScoreUpdating from 'features/score/containers/updating';
import NoDataYet from 'components/blank';
import { injectStores } from 'lib/stores';
import ScoreStatus from 'components/score_status';
import NewScore from 'features/score/containers/new';
import Registration from 'features/registration/containers/index';
import ConnectSegment from 'features/registration/containers/connect_segment';
import Router from './Router';

import './FontAwesome';

const stores = {
  currentProductStore: 'currentProductStore',
  scoresStore: 'scoresStore',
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
    has_data: PropTypes.bool,
    scoresStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
  };

  static childContextTypes = {
    lastExport: PropTypes.string,
    product: PropTypes.object,
    account: PropTypes.object, // used on segment overview, TODO: remove
    subscription: PropTypes.object, // used on segment overview, TODO: remove
  };

  static defaultProps = {
    has_data: false,
  };

  getChildContext () {
    const { lastExport, product } = this.props;

    return { lastExport, product };
  }

  componentWillMount () {
    const {
      scores,
      scoresStore,
      product,
      currentProductStore,
      history,
    } = this.props;

    this._focusStack = new FocusStack();
    currentProductStore.id = product.id;
    scoresStore.scores.replace(scores);

    if (scores.length) {
      const [, id,] = history.location.pathname.match(/^\/scores\/(\d+)/) || [];
      const urlId = parseInt(id, 10);
      const fallbackId = scores[0].id;
      if (scores.find(score => score.id === urlId)) {
        scoresStore.currentScoreId = urlId;
      } else {
        scoresStore.currentScoreId = fallbackId;
        if(history.location.pathname.startsWith('/score')) {
          history.push(`/scores/${fallbackId}/dashboard`);
        }
      }
    }
  }

  render () {
    const {
      has_data,
      product,
      scoresStore,
      user,
      subscription: {
        status,
        paywalled,
      },
      timezones,
    } = this.props;

    const score = scoresStore.currentScore;
    const { user_role } = user;
    const {
      attributes: {
        km_key,
        integrated_segment,
      }
    } = product;

    if (paywalled) {
      return <Paywall />;
    }

    if (!status) {
      return (
        <Registration
          user={user}
          timezones={timezones}
        />
      );
    }

    if (!has_data) {
      return integrated_segment
        ? <NoDataYet userRole={user_role} />
        : <ConnectSegment apiKey={km_key} />;
    }

    if (!score) {
      return (
        <NewScore
          firstScore
          product={product}
        />
      );
    }

    if (score.isUpdating) {
      return <ScoreUpdating />;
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

export default App;
