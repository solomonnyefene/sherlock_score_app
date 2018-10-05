import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop } from 'lodash';
import NodeTypeSelector from 'features/filters/containers/edit/node_type_selector';
import ButtonWithIcon from 'components/button_with_icon';
import Overlay from 'components/core/overlay';

import styles from 'features/filters/components/edit/modal.scss';

const EditModal = ({ node, onCancel, onSave, isValid, children, options, changeText }) => {
  const buttons = [
    {
      label: 'Cancel',
      handler: onCancel,
      style: styles.secondary,
      isDisabled: false,
    },
    {
      label: changeText,
      handler: () => {
        if (isValid) {
          onSave()
        }
      },
      style: styles.primary,
      isDisabled: !isValid
    },
  ];

  return (
    <div>
      <Overlay type="fixed" onClick={onCancel} className={styles.overlay} />
      <div className={styles.edit}>
        <div className={styles.container}>
          <div className={styles.node}>
            <NodeTypeSelector node={node} options={options} />
          </div>
          <div className={styles.filter}>
            {children}
            <div className={styles.footer}>
              {buttons.map(({ label, handler, style, isDisabled }) => (
                <ButtonWithIcon
                  key={label}
                  className={style}
                  onClick={handler}
                  disabled={isDisabled}
                >
                  {label}
                </ButtonWithIcon>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

EditModal.propTypes = {
  node: MobxTypes.observableObject.isRequired,
  onCancel: PropTypes.func,
  onSave: PropTypes.func,
  isValid: PropTypes.bool,
  changeText: PropTypes.string,
};

EditModal.defaultProps = {
  onCancel: noop,
  onSave: noop,
  isValid: false,
  changeText: 'Update',
};

export default observer(EditModal);
