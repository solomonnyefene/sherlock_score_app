import { faTimesCircle } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';
import styles from './tag_cloud.module.scss';

export default function tag_cloud(props) {
  var intercom_tag_ids = props.data.intercom_tag_ids || [];
  var mappedTags = props.mappedTags || [];
  var filtered = mappedTags.filter((val) => {
    return intercom_tag_ids.includes(val.value);
  });
  var removeTag = (e) => {
    var id = e.currentTarget.getAttribute('data-id');
    props.removeTag(id);
  };
  return (
    <div className={styles.box}>
      {filtered.map((tag, index) => {
        return (
          <div className={styles.badge} key={`tag-${index}`}>
            {tag.label.replace('#', '')}
            <span className={styles.close_button}>
              <FontAwesomeIcon
                icon={faTimesCircle}
                size="sm"
                data-id={tag.value}
                onClick={removeTag}
                className={styles.close_btn}
                color="#fff"
              />
            </span>
          </div>
        );
      })}
    </div>
  );
}
