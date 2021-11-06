import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';

import Select from 'components/core/select';
import TooltipButton from 'components/core/tooltip_button';
import styles from 'features/score/components/lookback.module.scss';
import { withUseRole } from '../../../lib/hooks/useRole';
@observer
class Lookback extends Component {
  static propTypes = {
    value: PropTypes.number.isRequired,
    options: PropTypes.array.isRequired,
    onChange: PropTypes.func,
    tooltip: PropTypes.string,
    score_id: PropTypes.number,
  };

  static defaultProps = {
    onChange: noop,
    tooltip: '',
  };

  render() {
    const { score_id, checkScorePermission } = this.props;
    const [hasViewEditProfile] = checkScorePermission(score_id, [
      'view_edit_profile',
    ]);
    const { value, options, onChange, tooltip } = this.props;

    return (
      <div className={styles.container}>
        <Select
          value={value}
          options={options}
          readOnly={!hasViewEditProfile}
          className="select-container"
          containerClass={styles.lookbackContainer}
          onChange={({ key }) => onChange(key)}
        />
        <span className={styles.label}>day engagement score</span>
        {tooltip && (
          <span className={styles.tooltip}>
            <TooltipButton
              size="minimal"
              theme="black"
              placement="below-left"
              title={tooltip}
            >
              <div className={styles.tooltipContent}>?</div>
            </TooltipButton>
          </span>
        )}
      </div>
    );
  }
}

export default withUseRole(Lookback);
