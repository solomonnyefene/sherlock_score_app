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

  render () {
    const { filter } = this.props;

    return (
      <TrendEditor
        negate={filter.negate}
        onChangeNegate={this._handleChangeNegate}
      >
        <ScoreEditor filter={filter} min={0} max={100} />
      </TrendEditor>
    );
  }
}

export default TrendEditorContainer;
