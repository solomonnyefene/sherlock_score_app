import React, { useEffect } from 'react';
import { useStateful, useArray } from 'react-hanger';
import CreatableSelect from 'react-select/lib/Creatable';
import { observer } from 'mobx-react';
import Select from 'react-select';
import pick from 'lodash/pick';
import capitalize from 'lodash/capitalize';

import { injectStores } from 'lib/stores';
import { Section, SectionTitle, SectionContent } from 'features/alerts/components/show/step';
import styles from './segment.scss';

const Segment = ({ stepData, completeStep, segmentsStore, scoresStore }) => {
  const segment = stepData.value.segment;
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
    .map(segment => ({
      ...segment,
      value: segment.id,
      label: segment.name,
      group: `${capitalize(segment.scope)} segments`,
    }));

  if(segment && segment.value && !segment.label) {
    const newSegment = filteredSegments.find(
      ({value}) => value === segment.value,
    );

    if(newSegment) {
      setSegment(newSegment);
    }
  }

  const options = [
    {
      label: 'User segments',
      options: filteredSegments.filter(({ scope }) => scope === 'user'),
    },
    {
      label: 'Account segments',
      options: filteredSegments.filter(({ scope }) => scope === 'account'),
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
