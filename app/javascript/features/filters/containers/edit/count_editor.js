import React, { Component, } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop } from 'lodash';
import CountEditor from 'features/filters/components/edit/count_editor';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';
import { GROUPED_NUMERIC_COMPARISON_MODES } from 'features/filters/constants/index';

@observer
class CountEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
  };

  _handleUpdateAmbit = ({ value }) => {
    const { filter } = this.props;

    filter.update({ ambit: value });
  };

  render () {
    const { filter } = this.props;

    return (
      <CountEditor
        ambit={filter.ambit}
        onChangeAmbit={newAmbit => this._handleUpdateAmbit(newAmbit)}
      >
        <ComparisonEditor
          filter={filter}
          options={GROUPED_NUMERIC_COMPARISON_MODES}
        />
      </CountEditor>
    );
  }
}

export default CountEditorContainer;
