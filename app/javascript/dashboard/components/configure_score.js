import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Button from 'components/core/new_button';
import Heading from 'components/layout/heading';
import Notice from 'components/core/notice';
import Slideout from 'components/core/slideout';
import ScoreSlideout from 'views/score/edit/slideout';

import style from './configure_score.scss';

const SAVED_SUCCESSFULLY = 'Your engagement score has been updated!';
const ERROR_SAVING = 'There was a problem saving your engagement score.';

class ConfigureScore extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired,
    onScoreSave: PropTypes.func.isRequired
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

  _onSave () {
    const { score, onScoreSave } = this.props;

    this._slideout.close();
    score.getConfig().removeUnweighted();
    score.save().then(
      () => {
        this._notice.show(SAVED_SUCCESSFULLY, 'success');
        setTimeout(() => {
          location.reload();
        }, 1000);
        analytics.track('Score saved');
      },
      () => {
        this._notice.show(ERROR_SAVING, 'error');
        analytics.track('Score save failed');
      }
    );
  }

  render () {
    const { score, events } = this.props;
    const scoreEventCount = score.getConfig().get('event_weights').length;

    return (
      <div>
        <Notice ref={notice => this._notice = notice} />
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
            onSave={() => this._onSave()}
          />
        </Slideout>
      </div>
    );
  }
}

export default ConfigureScore;
