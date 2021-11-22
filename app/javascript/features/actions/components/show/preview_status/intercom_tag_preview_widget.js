import React from 'react';
import styles from './intercom_preview.module.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTag } from '@fortawesome/pro-solid-svg-icons/faTag';
export default function IntercomTagPreviewWidget(props) {
  return (
    <div className={styles.tag} key={`tag-${props.index}`}>
      <FontAwesomeIcon
        icon={faTag}
        size="sm"
        data-id={props.tag.value}
        className={styles.tag_icon}
        color="#fff"
      />
      {props.tag.label.replace('#', '')}
    </div>
  );
}
