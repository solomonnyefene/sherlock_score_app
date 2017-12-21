import React from 'react';
import Period from 'models/period';
import PeriodPicker from 'components/date_picker/period_picker';
import BackboneConnections from 'higher_orders/backbone_connections';

const GlobalPeriodEditor = ({ editing, filter, options, preventFutureDates = true }) => {
  const period = filter.get('dateRange');

  return (
    <span className="global-date-range">
      {!editing && <span className="filter-editor--date-range">{period.humanize()}</span>}
      {editing && <div className="filter-view--mixin">
        <PeriodPicker
          options={options}
          period={period || Period.parse({})}
          onChange={dateRange => filter.set({ dateRange })}
          preventFutureDates={preventFutureDates}
        />
      </div>}
    </span>
  );
};

export default BackboneConnections([
  { propName: 'filter', props: ['dateRange'] }
], GlobalPeriodEditor);
