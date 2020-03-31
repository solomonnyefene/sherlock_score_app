import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import ReactSelect from 'react-select';
import ButtonWithIcon from 'components/button_with_icon';

import styles from 'features/account_settings/components/mapping.module.scss';

const Mapping = (props) => {
  const {
    accountId,
    accountDisplayName,
    idTraits,
    displayTraits,
    onChangeAccountId,
    onChangeAccountDisplayName,
    onSave,
    isValid,
  } = props;

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label}>Account ID</label>
          <ReactSelect
            value={accountId}
            options={idTraits}
            onChange={onChangeAccountId}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Account Display Name</label>
          <ReactSelect
            value={accountDisplayName}
            options={displayTraits}
            onChange={onChangeAccountDisplayName}
          />
        </div>
      </div>
      <ButtonWithIcon
        disabled={!isValid}
        onClick={onSave}
        variant="primary"
        style={{ margin: 'auto' }}
      >
        Save Settings
      </ButtonWithIcon>
      <p className={styles.info}>
        {"(don't worry - you can change this later)"}
      </p>
    </div>
  );
};

Mapping.propTypes = {
  accountId: PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  }),
  accountDisplayName: PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  }),
  idTraits: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  displayTraits: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  isValid: PropTypes.bool,
  onChangeAccountIdTrait: PropTypes.func,
  onChangeAccountDisplayNameTrait: PropTypes.func,
  onSave: PropTypes.func,
};

Mapping.defaultProps = {
  isValid: false,
  onChangeAccountIdTrait: noop,
  onChangeAccountDisplayNameTrait: noop,
  onSave: noop,
};

export default observer(Mapping);
