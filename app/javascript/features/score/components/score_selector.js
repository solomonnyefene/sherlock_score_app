import classnames from 'classnames';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'lodash';
import { observer } from 'mobx-react';

import AccessWarning from 'components/access_warning';
import Select from 'components/select';
import styles from 'features/score/components/score_selector.module.scss';
import { withUseRole } from 'lib/hooks/useRole';

@observer
class ScoreSelector extends Component {
  static propTypes = {
    options: PropTypes.array.isRequired,
    onChange: PropTypes.func,
    onClickLabel: PropTypes.func,
    value: PropTypes.number.isRequired,
    currentName: PropTypes.string.isRequired,
    editLink: PropTypes.string.isRequired,
    onNew: PropTypes.func,
    active: PropTypes.bool,
  };

  static defaultProps = {
    onClickLabel: noop,
    onChange: noop,
    onNew: noop,
    active: true,
  };

  render() {
    const {
      active,
      checkPermission,
      checkScorePermission,
      onChange,
      onClickLabel,
      onNew,
      options,
      value,
    } = this.props;

    if (!options.length) {
      return null;
    }

    const labelClassnames = classnames(styles.selectLabel, {
      [styles.active]: active,
    });

    const label = <span className={labelClassnames}>Score Profiles</span>;

    const hasPermissions = checkPermission('score:create');

    const getPermittedScores = (options) => {
      // return options;
      return options.filter((opt) => {
        var [view_profile, view_edit_profile] = checkScorePermission(
          opt['key'],
          ['view_profile', 'view_edit_profile']
        );
        return view_profile || view_edit_profile;
      });
    };
    
    return (
      <div className={styles.score}>
        <Select
          key="Score Profiles"
          action={<NewScoreOption disabled={!hasPermissions} />}
          value={value}
          options={getPermittedScores(options)}
          onAction={hasPermissions && onNew}
          onChange={onChange}
          dropdownLabel={label}
          containerClass={styles.selectContainer}
          labelClickHandler={onClickLabel}
          showDropdownArrow={false}
          dropDownContainerClass={styles.dropDownContainer}
        />
      </div>
    );
  }
}

const NewScoreOption = ({ disabled }) => {
  return disabled ? (
    <AccessWarning action="create new score profiles">
      <span className="text-gray-600">+ New Score Profile</span>
    </AccessWarning>
  ) : (
    '+ New Score Profile'
  );
};

export default withUseRole(ScoreSelector);
