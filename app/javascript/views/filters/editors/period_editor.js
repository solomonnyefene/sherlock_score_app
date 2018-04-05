import React from 'react';
import PeriodPicker from 'components/date_picker/period_picker';
import BackboneConnections from 'higher_orders/backbone_connections';

const PeriodEditor = ({ editing, filter, options, preventFutureDates = true }) => {
  const period = filter.get('dateRange');

  if (!editing) {
    return <span className="filter-v2--date-label">{period.humanize()}</span>;
  }

  return (
    <div className="filter-view--mixin">
      <PeriodPicker
        filterType={filter.get('type')}
        options={options}
        period={period}
        onChange={dateRange => filter.set({ dateRange })}
        preventFutureDates={preventFutureDates}
      />
    </div>
  );
};

export default BackboneConnections([
  { propName: 'filter', props: ['dateRange'] }
], PeriodEditor);
