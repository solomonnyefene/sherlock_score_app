import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, find, } from 'lodash';
import ComparisonEditor from 'features/filters/components/edit/comparison_editor';
import { NUMERIC_MODES, GROUPED_COMPARISON_MODES } from 'features/filters/constants/index';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class ComparisonEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    min: PropTypes.number,
    max: PropTypes.number,
    suggestions: PropTypes.shape({
      loading: PropTypes.bool,
      items: PropTypes.arrayOf(PropTypes.shape({
        label: PropTypes.string,
        value: PropTypes.string,
      })),
    }),
    options: PropTypes.arrayOf(PropTypes.shape({
      label: PropTypes.string,
      options: PropTypes.arrayOf(PropTypes.shape({
        key: PropTypes.string,
        label: PropTypes.string,
        comparisonString: PropTypes.bool,
        comparisonRange: PropTypes.bool,
      })),
    })),
  };

  static defaultProps = {
    min: 0,
    max: 100,
    options: GROUPED_COMPARISON_MODES,
  };

  _bound (value, min, max) {
    const coerced = parseInt(value, 10) || 0;
    const bounded = Math.min(max, coerced);

    return Math.max(min, bounded);
  }

  _handleChangeComparisonMode = ({ value }) => {
    const { filter } = this.props;

    filter.updateComparisonMode(value);
  };

  _handleChangeComparisonString = ({ target: { value } }) => {
    console.log(value)
    const { filter, min, max, coerceNumeric } = this.props;
    const isNumeric = !!find(NUMERIC_MODES, { key: filter.comparisonMode })
    const bounded = isNumeric ? this._bound(value, min, max) : value;
    const comparisonString = `${bounded}`;

    filter.update({ comparisonString });
  };

  _handleChangeComparisonRangeMin = ({ target: { value } }) => {
    const { filter, min, max } = this.props;
    const comparisonRangeMin = this._bound(value, min, max);

    filter.update({ comparisonRangeMin });
  };

  _handleChangeComparisonRangeMax = ({ target: { value } }) => {
    const { filter, min, max } = this.props;
    const comparisonRangeMax = this._bound(value, min, max);

    filter.update({ comparisonRangeMax });
  };

  render () {
    const { filter, options, suggestions } = this.props;
    const isNumeric = !!find(NUMERIC_MODES, { key: filter.comparisonMode });

    return (
      <ComparisonEditor
        comparisonMode={filter.comparisonMode}
        comparisonModes={options}
        comparisonString={filter.comparisonString}
        comparisonStringSuggestions={suggestions}
        comparisonRangeMin={filter.comparisonRangeMin}
        comparisonRangeMax={filter.comparisonRangeMax}
        onChangeComparisonMode={this._handleChangeComparisonMode}
        onChangeComparisonString={this._handleChangeComparisonString}
        onChangeComparisonRangeMin={this._handleChangeComparisonRangeMin}
        onChangeComparisonRangeMax={this._handleChangeComparisonRangeMax}
        isNumeric={isNumeric}
      />
    );
  }
}

export default ComparisonEditorContainer;
