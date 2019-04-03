import React, { useEffect } from 'react';
import { useStateful, useArray } from 'react-hanger';
import CreatableSelect from 'react-select/lib/Creatable';
import { observer } from 'mobx-react';
import Select from 'react-select';
import pick from 'lodash/pick';

import { injectStores } from 'lib/stores';
import { Section, SectionTitle, SectionContent } from 'features/alerts/components/show/step';
import styles from './segment.scss';

const Segment = ({ stepData, completeStep, segmentsStore, scoresStore }) => {
  const segments = useArray([]);

  useEffect(() => {
    segmentsStore.segments
      .loadSegments()
      .then(data => segments.setValue(data.map(
        segment => pick(segment, ['id', 'name', 'scope', 'score_id', 'default'])
      )));
  }, []);

  const setSegment = newSegment => {
    const newStepData = {
      ...stepData.value,
      key: 'segment',
      segment: newSegment,
    };

    stepData.setValue(newStepData);
    completeStep();
  };

  const filteredSegments = segments.value
    .filter(({ score_id }) => score_id === scoresStore.currentScoreId)
    .map(segment => ({ ...segment, value: segment.id, label: segment.name }));
  const userSegments = filteredSegments
    .filter(({ scope }) => scope === 'user')
    .map(segment => ({ ...segment, group: 'User segments' }));
  const groupSegments = filteredSegments
    .filter(({ scope }) => scope === 'account')
    .map(segment => ({ ...segment, group: 'Account segments' }));

  const options = [
    {
      label: 'User segments',
      options: userSegments,
    },
    {
      label: 'Account segments',
      options: groupSegments,
    },
  ];

  return (
    <Section>
      <SectionTitle>For which segment?</SectionTitle>
      <SectionContent>
        <Select
          options={options}
          className={styles.select}
          value={stepData.value.segment}
          onChange={setSegment}
        />
      </SectionContent>
    </Section>
  );
};

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

export default injectStores(stores)(Segment);
