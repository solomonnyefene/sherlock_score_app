import React, { Component, useState } from 'react';
import {
  SectionContent,
  SectionTitle,
} from 'features/actions/components/show/step';
import Button from 'components/button_with_icon';
import styles from './intercom_preview.module.scss';

import IntercomTagPreview from '../preview_status/intercom_tag_preview_widget';

export default function intercom_preview({
  isEdit,
  setIsError,
  stepData,
  showPreview,
  action,
}) {
  const [edit, setEdit] = useState(false);
  const handleButtonClick = () => setEdit(!edit);
  const intercom_tag_ids = stepData.action.value.detail.intercom_tag_ids || [];
  const mappedTags = stepData.action.value.detail.mappedTags || [];
  var filtered = mappedTags.filter((val) => {
    return intercom_tag_ids.includes(val.value);
  });
  const preview = () => {
    return (
      <>
        <SectionTitle>
          Records in Intercom will be tagged with the following tags when they
          meet the conditions of this Action
        </SectionTitle>
        <SectionContent>
          <div className={styles.container}>
            {filtered.map((tag, index) => {
              return <IntercomTagPreview tag={tag} index={index} />;
            })}
          </div>
        </SectionContent>
      </>
    );
  };

  const noTagSelected = () => {
    return (
      <>
        <SectionTitle>No Tag selected</SectionTitle>
        <SectionContent>
          <p>Select a tag to preview it</p>
        </SectionContent>
      </>
    );
  };
  return <div>{intercom_tag_ids.length > 0 ? preview() : noTagSelected()}</div>;
}
