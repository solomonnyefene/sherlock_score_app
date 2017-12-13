import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Header from './slideout_header';
import Content from './slideout_content';
import Footer from './slideout_footer';
import Notice from 'components/core/notice';

const SAVED_SUCCESSFULLY = 'Your engagement score has been updated!';
const ERROR_SAVING = 'There was a problem saving your engagement score.';

class ScoreSlideout extends Component {
  static propTypes = {
    events: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    onCancel: PropTypes.func.isRequired
  };

  _save () {
    const { score } = this.props;

    score.getConfig().removeUnweighted();
    score.save().then(
      () => this._notice.show(SAVED_SUCCESSFULLY, 'success'),
      () => this._notice.show(ERROR_SAVING, 'error')
    );
  }

  render () {
    const { score, events, onCancel } = this.props;

    return (
      <div>
        <Notice ref={notice => this._notice = notice} />
        <Header config={score.getConfig()} />
        <Content config={score.getConfig()} events={events} />
        <Footer onSave={() => this._save()} onCancel={onCancel}/>
      </div>
    );
  }
}

export default ScoreSlideout;
