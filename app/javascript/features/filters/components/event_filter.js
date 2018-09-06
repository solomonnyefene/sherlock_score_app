import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { toInteger, find, } from 'lodash';
import Icon from 'components/core/icon';
import ReactSelect from 'components/react_select';
import { pluralize, } from 'util/format';
import DatePicker from 'features/date_picker/containers/date_picker';
import { FREQUENCIES, } from 'features/filters/constants/index';
import PropertyFilter from 'features/filters/containers/property_filter';

const styles = theme => ({
  propertyLabel: {
    position: 'absolute',
    left: theme.spacing.unit * 4,
  },
  frequencyValue: {
    width: 8 * theme.spacing.unit,
  },
  frequencyValueSuffix: {
    marginLeft: theme.spacing.unit / 2,
  },
  addContainer: {
    margin: `${-1 * theme.spacing.unit}px 0`,
  },
});

const propTypes = {
  event: PropTypes.string.isRequired,
  events: PropTypes.array.isRequired,
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencyValue: PropTypes.number.isRequired,
  withProperty: PropTypes.bool.isRequired,
  firstEver: PropTypes.bool.isRequired,
  filter: MobxTypes.observableObject.isRequired,
  onChangeEvent: PropTypes.func.isRequired,
  onChangeFrequencyOccurrence: PropTypes.func.isRequired,
  onChangeFrequencyValue: PropTypes.func.isRequired,
  onChangeWithProperty: PropTypes.func.isRequired,
  dateRange: MobxTypes.observableObject.isRequired,
  showDateRange: PropTypes.bool.isRequired,
  classes: PropTypes.shape({
    propertyLabel: PropTypes.string.isRequired,
    frequencyValue: PropTypes.string.isRequired,
    frequencyValueSuffix: PropTypes.string.isRequired,
  }).isRequired,
  options: PropTypes.shape({
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

@observer
class EventFilter extends Component {
  static propTypes = propTypes;

  onValueChange = ({ target: { value, }, }) => {
    const { onChangeFrequencyValue, } = this.props;

    onChangeFrequencyValue(Math.max(toInteger(value), 1));
  };

  renderDateRange() {
    const { dateRange, options: { dateRanges, }, } = this.props;

    return (
      <Grid item xs>
        <DatePicker period={dateRange} options={dateRanges} />
      </Grid>
    );
  }

  renderPropertyFilter() {
    const {
      classes, filter, onChangeWithProperty, options,
    } = this.props;

    return (
      <Grid item container alignItems="center" spacing={8}>
        <Typography className={classes.propertyLabel}>
          with property
        </Typography>
        <Grid item xs>
          <PropertyFilter filter={filter} showDateRange={false} options={options} />
        </Grid>
        <Grid item>
          <Tooltip title="Remove property">
            <IconButton onClick={onChangeWithProperty}>
              <Icon icon={Icon.CLOSE} />
            </IconButton>
          </Tooltip>
        </Grid>
      </Grid>
    );
  }

  renderAddPropertyButton() {
    const { classes, onChangeWithProperty, } = this.props;

    return (
      <Grid item>
        <div className={classes.addContainer}>
          <Tooltip title="Add a property" placement="top">
            <IconButton variant="fab" onClick={onChangeWithProperty}>
              <Icon icon={Icon.CHEVRON_RIGHT} />
            </IconButton>
          </Tooltip>
        </div>
      </Grid>
    );
  }

  render() {
    const {
      event, frequencyOccurrence, frequencyValue, withProperty, classes,
      onChangeEvent, onChangeFrequencyOccurrence, showDateRange, events, firstEver,
    } = this.props;

    const occurrence = firstEver ? 'first_ever' : frequencyOccurrence;
    const suffix = occurrence === 'top_percent' ? '%' : pluralize(frequencyValue, 'time');
    const max = occurrence === 'top_percent' ? '100' : undefined;
    const eventOptions = events.map(({ key, label, }) => ({ value: key, label, }));
    const freqOptions = FREQUENCIES.map(({ key, label, }) => ({ value: key, label, }));
    const eventValue = find(eventOptions, { value: event, });
    const occurrenceValue = find(freqOptions, { value: occurrence, });

    return (
      <Grid container direction="column" spacing={8}>
        <Grid item container spacing={8}>
          <Grid item xs={3}>
            <ReactSelect
              options={eventOptions}
              value={eventValue}
              onChange={onChangeEvent}
            />
          </Grid>
          <Grid item xs={2}>
            <ReactSelect
              options={freqOptions}
              onChange={onChangeFrequencyOccurrence}
              value={occurrenceValue}
            />
          </Grid>
          {!firstEver && (
            <Grid item>
              <TextField
                type="number"
                min="1"
                max={max}
                onChange={this.onValueChange}
                value={frequencyValue}
                className={classes.frequencyValue}
              />
              <span className={classes.frequencyValueSuffix}>{suffix}</span>
            </Grid>
          )}
          {showDateRange && this.renderDateRange()}
          {!withProperty && this.renderAddPropertyButton()}
        </Grid>
        {withProperty && this.renderPropertyFilter()}
      </Grid>
    );
  }
}

export default EventFilter;
