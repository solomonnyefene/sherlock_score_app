import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { find, } from 'lodash';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import ReactSelect from 'components/react_select';
import DatePicker from 'features/date_picker/containers/date_picker';
import { TEXT_COMPARISON_MODES, NUMERIC_COMPARISON_MODES, ALL_COMPARISON_MODES, } from '../constants';

const propTypes = {
  property: PropTypes.string.isRequired,
  comparisonMode: PropTypes.string.isRequired,
  comparisonString: PropTypes.string.isRequired,
  comparisonRangeMin: PropTypes.number.isRequired,
  comparisonRangeMax: PropTypes.number.isRequired,
  onChangeProperty: PropTypes.func.isRequired,
  onChangeMode: PropTypes.func.isRequired,
  onChangeString: PropTypes.func.isRequired,
  onChangeMin: PropTypes.func.isRequired,
  onChangeMax: PropTypes.func.isRequired,
  showDateRange: PropTypes.bool.isRequired,
  dateRange: MobxTypes.observableObject.isRequired,
  options: PropTypes.shape({
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

@observer
class PropertyFilter extends Component {
  static propTypes = propTypes;

  getModeOptions() {
    const { property, } = this.props;
    const traits = [] // TODO: implement traits store
    const { numeric, } = find(traits, { key: property, });
    const options = numeric ? NUMERIC_COMPARISON_MODES : TEXT_COMPARISON_MODES;

    return options.map(({ key, label, }) => ({ value: key, label, }));
  }

  renderPropertySelect() {
    const { onChangeProperty, property, } = this.props;
    const traits = [] // TODO: implement traits store
    const options = traits.map(({ key, label, }) => ({ value: key, label, }));
    const value = find(options, { value: property, });

    return (
      <Grid item xs={3}>
        <ReactSelect
          options={options}
          onChange={onChangeProperty}
          value={value}
        />
      </Grid>
    );
  }

  renderModeSelect() {
    const { comparisonMode, onChangeMode, } = this.props;
    const modeOptions = this.getModeOptions();
    const modeValue = find(modeOptions, { value: comparisonMode, });

    return (
      <Grid item xs={3}>
        <ReactSelect
          options={modeOptions}
          onChange={onChangeMode}
          value={modeValue}
        />
      </Grid>
    );
  }

  renderComparisonRange() {
    const {
      onChangeMin, onChangeMax, comparisonRangeMin, comparisonRangeMax,
    } = this.props;

    return (
      <Grid item container spacing={8} xs alignItems="center">
        <Grid item>
          <TextField
            type="number"
            onChange={onChangeMin}
            value={comparisonRangeMin}
          />
        </Grid>
        <Grid item component={Typography}>to</Grid>
        <Grid item>
          <TextField
            type="number"
            onChange={onChangeMax}
            value={comparisonRangeMax}
          />
        </Grid>
      </Grid>
    );
  }

  renderComparisonString() {
    const { comparisonString, onChangeString, } = this.props;

    return (
      <Grid item>
        <TextField
          onChange={onChangeString}
          value={comparisonString}
        />
      </Grid>
    );
  }

  renderDateRange() {
    const { dateRange, options: { dateRanges, }, } = this.props;

    return (
      <Grid item xs>
        <DatePicker period={dateRange} options={dateRanges} />
      </Grid>
    );
  }

  render() {
    const { comparisonMode, showDateRange, } = this.props;
    const mode = find(ALL_COMPARISON_MODES, { key: comparisonMode, });

    return (
      <Grid container spacing={8}>
        {this.renderPropertySelect()}
        {this.renderModeSelect()}
        {mode.comparisonString && this.renderComparisonString()}
        {mode.comparisonRange && this.renderComparisonRange()}
        {showDateRange && this.renderDateRange()}
      </Grid>
    );
  }
}

export default PropertyFilter;
