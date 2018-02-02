import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Button from 'components/core/new_button';
import Header from './header';
import Slideout from 'components/core/slideout';
import ScoreSlideout from 'views/score/edit/slideout';

import Heading from 'components/layout/heading';

import style from './configure_score.scss';

class ConfigureScore extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  };

  componentDidMount () {
    const { score, events } = this.props;
    const config = score.getConfig();

    if (config.isEmpty()) {
      this._openPanel();
    }
  }

  _closePanel () {
    this._slideout.close();
  }

  _openPanel () {
    this._slideout.open();
  }

  render () {
    const { score, events } = this.props;
    const scoreEventCount = score.getConfig().get('event_weights').length;

    return (
      <div>
        <Heading>
          Score dashboard
          {scoreEventCount > 0 && <Button className={style.configureButton} onClick={() => this._openPanel()}>Configure score</Button>}
        </Heading>
        {scoreEventCount === 0 && (
          <div className={classNames(style.configureScore, style.cell)}>
            <h1>Configure your score</h1>
            <p>You're almost there. Just tell us what your key events are, and we'll score your users.</p>
            <Button onClick={() => this._openPanel()}>Configure score</Button>
          </div>
        )}
        <Slideout ref={el => this._slideout = el}>
          <ScoreSlideout
            score={score}
            events={events}
            onCancel={() => this._closePanel()}
          />
        </Slideout>
      </div>
    );
  }
}

export default ConfigureScore;
