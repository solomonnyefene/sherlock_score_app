import PropTypes from 'prop-types';
import React from 'react';
import Period from 'models/period';
import FlashMessage from 'components/core/flash_message';
import PeriodPicker from 'components/date_picker/period_picker';

class ListPeriodEditor extends React.Component {
  static propTypes = {
    filter: PropTypes.object.isRequired,
    options: PropTypes.array.isRequired,
    preventFutureDates: PropTypes.bool
  };

  static defaultProps = {
    preventFutureDates: true
  };

  onChange = dateRange => {
    this.props.filter.set({ dateRange });
    this.props.filter.setChildDateRanges(dateRange);
    this.refs.flashMessage.flash();
  }

  _renderPicker () {
    const { options, filter, preventFutureDates } = this.props;

    return (
      <div className="filter-view--mixin">
        <PeriodPicker
          options={options}
          onChange={this.onChange}
          label='Change all condition dates'
          period={filter.get('dateRange') || Period.parse({})}
          disabled={filter.isEmpty()}
          preventFutureDates={preventFutureDates}
        />
      </div>
    );
  }

  render () {
    return (
      <span className="list-date-range-editor">
        <FlashMessage ref="flashMessage">
          <span className="filter-feedback--info">Date updated!</span>
        </FlashMessage>
        {this._renderPicker()}
      </span>
    );
  }
}

export default ListPeriodEditor;
