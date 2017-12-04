import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Header from './slideout_header';
import Content from './slideout_content';
import Footer from './slideout_footer';

const SAVED_SUCCESSFULLY = 'Your engagement score has been updated!';
const ERROR_SAVING = 'There was a problem saving your engagement score.';

class ScoreSlideout extends Component {
  static propTypes = {
    events: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    config: PropTypes.object.isRequired,
    onCancel: PropTypes.func.isRequired
  };

  static contextTypes = {
    app: PropTypes.object.isRequired
  };

  _save () {
    const { score, config } = this.props;
    const { app } = this.context;

    config.removeUnweighted();
    score.save().then(
      () => app.notify.success(SAVED_SUCCESSFULLY),
      () => app.notify.error(ERROR_SAVING)
    );
  }

  render () {
    const { config, events, onCancel } = this.props;

    return (
      <div>
        <Header config={config} />
        <Content config={config} events={events} />
        <Footer onSave={() => this._save()} onCancel={onCancel}/>
      </div>
    );
  }
}

export default ScoreSlideout;
