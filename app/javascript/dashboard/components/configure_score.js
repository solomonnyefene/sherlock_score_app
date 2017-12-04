import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Button from 'components/button';
import Header from './header';

import style from './configure_score.scss';

class ConfigureScore extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  };

  _closePanel () {
    this.slideout.close();
  }

  _openPanel () {
    this.slideout.open();
  }

  render () {
    const { score, events } = this.props;

    return (
      <div className={classNames(style.configureScore, style.cell)}>
        <h1>Configure your score</h1>
        <p>You're almost there. Just tell us what your key events are and we'll score your users.</p>
        <Button onClick={() => this._openPanel()}>Configure score</Button>
        <Slideout ref={el => this.slideout = el}>
          <ScoreSlideout
            score={score}
            config={score.getMetricConfig()}
            events={events}
            onCancel={() => this._closePanel()}
          />
        </Slideout>
      </div>
    );
  }
}

export default ConfigureScore;
