import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Header from './slideout_header';
import Content from './slideout_content';
import Footer from './slideout_footer';

class ScoreSlideout extends Component {
  static propTypes = {
    events: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    onCancel: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired
  };

  render () {
    const { score, events, onCancel, onSave } = this.props;

    return (
      <div>
        <Header config={score.getConfig()} />
        <Content config={score.getConfig()} events={events} />
        <Footer onSave={onSave} onCancel={onCancel}/>
      </div>
    );
  }
}

export default ScoreSlideout;
