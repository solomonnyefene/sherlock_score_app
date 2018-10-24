import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import ReactSelect from 'react-select';
import ButtonWithIcon from 'components/button_with_icon';

import styles from 'features/account_settings/components/mapping.scss';

const Mapping = props => {
  const {
    accountId, accountDisplayName, traits, disallowAccountIdMapping,
    onChangeAccountId, onChangeAccountDisplayName, onSave, isValid,
  } = props;

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {disallowAccountIdMapping && (
          <div className={styles.field}>
            <label className={styles.label}>
              Account ID
            </label>
            <ReactSelect
              isDisabled={disallowAccountIdMapping}
              value={accountId}
              options={traits}
              onChange={onChangeAccountId}
            />
          </div>
        )}
        <div className={disallowAccountIdMapping ? styles.field : styles.fullwidth}>
          <label className={styles.label}>
            Account Display Name
          </label>
          <ReactSelect
            value={accountDisplayName}
            options={traits}
            onChange={onChangeAccountDisplayName}
          />
        </div>
      </div>
      <ButtonWithIcon
        disabled={!isValid}
        onClick={onSave}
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
  traits: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
  isValid: PropTypes.bool,
  disallowAccountIdMapping: PropTypes.bool,
  onChangeAccountIdTrait: PropTypes.func,
  onChangeAccountDisplayNameTrait: PropTypes.func,
  onSave: PropTypes.func,
};

Mapping.defaultProps = {
  isValid: false,
  disallowAccountIdMapping: false,
  onChangeAccountIdTrait: noop,
  onChangeAccountDisplayNameTrait: noop,
  onSave: noop,
};

export default observer(Mapping);
