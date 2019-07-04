import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { pluralize, } from 'util/format';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizePeriod = ({ presetOnly, label, date, unit, units, suffix }) => {
  const humanized = presetOnly ? label :
    `${label} ${date} ${pluralize(date, unit, units)} ${suffix}`.trim();

  return <span className={styles.date}>{humanized}</span>;
};

HumanizePeriod.propTypes = {
  label: PropTypes.string,
  presetOnly: PropTypes.bool,
  unit: PropTypes.string,
  units: PropTypes.string,
  suffix: PropTypes.string,
  date: PropTypes.oneOfType([
    PropTypes.string, PropTypes.number,
  ]),
};

HumanizePeriod.defaultProps = {
  presetOnly: false,
  label: '',
  unit: '',
  units: '',
  suffix: '',
  date: '',
};

export default observer(HumanizePeriod);
