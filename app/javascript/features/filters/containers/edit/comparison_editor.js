import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, } from 'lodash';
import ComparisonEditor from 'features/filters/components/edit/comparison_editor';
import { NUMERIC_COMPARISON_MODES } from 'features/filters/constants/index';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class ComparisonEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {

  };

  _handleChangeComparisonMode = ({ value }) => {
    const { filter } = this.props;

    filter.update({ comparisonMode: value });
  };

  _handleChangeComparisonString = ({ target: { value } }) => {
    const { filter } = this.props;

    // TODO: Need min/max bounds? Allow flows?  Negatives?
    filter.update({ comparisonString: parseInt(value, 10) });
  };

  render () {
    const { filter } = this.props;

    return (
      <ComparisonEditor
        comparisonMode={filter.comparisonMode}
        comparisonModes={NUMERIC_COMPARISON_MODES}
        comparisonString={filter.comparisonString}
        hasComparisonRange={filter.requiresComparisonRange}
        hasComparisonString={filter.requiresComparisonString}
        comparisonRangeMin={filter.comparisonRangeMin}
        comparisonRangeMax={filter.comparisonRangeMax}
        onChangeComparisonMode={this._handleChangeComparisonMode}
        onChangeComparisonString={this._handleChangeComparisonString}
      />
    );
  }
}

export default ComparisonEditorContainer;
