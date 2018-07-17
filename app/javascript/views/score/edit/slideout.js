import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'lodash';
import Header from './slideout_header';
import Content from './slideout_content';

class ScoreSlideout extends Component {
  static propTypes = {
    events: PropTypes.array.isRequired,
    onCancel: PropTypes.func,
    onSave: PropTypes.func
  }

  static defaultProps = {
    onCancel: noop,
    onSave: noop
  };

  state = {
    tab: 'configure'
  }

  onTab = tab => this.setState({ tab })

  render () {
    return (
      <div>
        <Header {...this.state} onTab={this.onTab} {...this.props} />
        <Content {...this.state} onTab={this.onTab} {...this.props} />
      </div>
    );
  }
}

export default ScoreSlideout;
