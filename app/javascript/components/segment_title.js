import React from 'react';
import isArray from 'lodash/isArray';
import PageTitle from 'components/page_title'
import styles from './segment_title.module.scss';
import classnames from 'classnames'

export default ({ title, actions, isEditable, onChangeName }) => (
  <div className={styles.titleBar}>
  <div className={classnames({
    [styles.title]: !isEditable,
  })}>
      <PageTitle
        small
        editable={isEditable}
        value={title}
        onChange={onChangeName}
      />
    </div>
    {actions && isArray(actions)
      ? (
        <div className={styles.actionContainer}>
          { actions }
        </div>
      ) : null
    }
  </div>
);
