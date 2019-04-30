import React, { useEffect } from 'react';
import { useStateful, useArray, usePrevious } from 'react-hanger';
import CreatableSelect from 'react-select/lib/Creatable';
import { observer } from 'mobx-react';
import Select from 'react-select';
import pick from 'lodash/pick';
import capitalize from 'lodash/capitalize';

import { injectStores } from 'lib/stores';
import isValid from 'lib/is_valid';
import { Section, SectionTitle, SectionContent } from 'features/alerts/components/show/step';
import styles from './segment.scss';

export const mapToRequest = (trigger) => {
  const segment = {
    scope: trigger.segment.scope,
    score_id: trigger.scoreProfile.value,
    segment_id: trigger.segment.value,
  };

  const schemaValidate = [
    {
      key: "segment_id",
      message: "Please select a segment"
    },
  ];

  return isValid(schemaValidate, segment);
};

export const isDone = trigger => trigger.segment.value;

const Segment = ({ stepData, completeStep, segmentsStore, scoresStore }) => {
  const { segment, scoreProfile } = stepData.value;
  const segments = useArray([]);

  const setSegment = newSegment => {
    const newStepData = {
      ...stepData.value,
      key: 'segment',
      segment: newSegment,
    };

    stepData.setValue(newStepData);
    completeStep();
  };

  const clearSegment = () => {
    const newStepData = {
      ...stepData.value,
      key: 'segment',
      segment: {},
    };

    stepData.setValue(newStepData);
    completeStep(true);
  };

  const previousState = usePrevious(stepData.value);
  useEffect(() => {
    const newScoreProfileId = scoreProfile && scoreProfile.value;
    const oldScoreProfileId = previousState && previousState.scoreProfile &&
      previousState.scoreProfile.value;

    if (!newScoreProfileId || newScoreProfileId === oldScoreProfileId) {
      return;
    }

    if (oldScoreProfileId) {
      clearSegment();
    }

    segments.setValue([]);

    segmentsStore.segments
      .loadSegments(newScoreProfileId)
      .then(data => segments.setValue(data.map(
        segment => pick(segment, ['id', 'name', 'scope', 'score_id', 'default'])
      )));
  }, [stepData.value]);

  const filteredSegments = segments.value
    .map(segment => ({
      ...segment,
      value: segment.id,
      label: segment.name,
      group: `${capitalize(segment.scope)} segments`,
    }));

  if(segment && segment.value && !segment.label && scoreProfile) {
    const newSegment = filteredSegments.find(
      ({value, score_id}) => (
        value === segment.value && score_id === scoreProfile.value
      )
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

  if (!scoreProfile) {
    return null;
  }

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
