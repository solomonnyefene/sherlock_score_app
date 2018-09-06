import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { pluralize, } from 'util/format';

const HumanizePeriod = ({
  preset,
  usePreset,
  label,
  unit,
  units,
  suffix,
  date,
}) => {
  if (usePreset) {
    return <span>{preset}</span>;
  }

  const unitLabel = pluralize(date, unit, units);
  return <span>{`${label} ${date} ${unitLabel} ${suffix}`.trim()}</span>;
};

HumanizePeriod.propTypes = {
  preset: PropTypes.string,
  usePreset: PropTypes.bool.isRequired,
  label: PropTypes.string,
  unit: PropTypes.string,
  units: PropTypes.string,
  suffix: PropTypes.string,
  date: PropTypes.oneOfType([
    PropTypes.string, PropTypes.number,
  ]),
};

HumanizePeriod.defaultProps = {
  preset: '',
  label: '',
  unit: '',
  units: '',
  suffix: '',
  date: '',
};

export default observer(HumanizePeriod);
