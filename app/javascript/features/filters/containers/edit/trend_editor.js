import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import TrendEditor from 'features/filters/components/edit/trend_editor';
import ScoreEditor from 'features/filters/containers/edit/score_editor';

@observer
class TrendEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
  };

  _handleChangeNegate = ({ value }) => {
    const { filter } = this.props;

    filter.update({ negate: value });
  };

  _handleChangeCompareTo = ({ value }) => {
    const { filter } = this.props;

    filter.update({ compareTo: value });
  };

  render () {
    const { filter } = this.props;

    return (
      <TrendEditor
        negate={filter.negate}
        compareTo={filter.compareTo}
        onChangeNegate={this._handleChangeNegate}
        onChangeCompareTo={this._handleChangeCompareTo}
      >
        <ScoreEditor filter={filter} min={0} max={100} />
      </TrendEditor>
    );
  }
}

export default TrendEditorContainer;
