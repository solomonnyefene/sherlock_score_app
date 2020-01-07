import React, { useEffect } from 'react';
import { useStateful, useArray, usePrevious } from 'react-hanger';
import CreatableSelect from 'react-select/lib/Creatable';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import Segment from 'features/segments/stores/models/segment';
import { observer } from 'mobx-react';
import { faTimes } from 'start_up/FontAwesome';
import ConditionActivate from 'features/activation/components/index';
import Select from 'react-select';
import pick from 'lodash/pick';
import capitalize from 'lodash/capitalize';
import { SCOPES, LIST_TYPES } from 'features/filters/constants';
import { injectStores } from 'lib/stores';
import isValid from 'lib/is_valid';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/alerts/components/show/step';
import styles from './segment.module.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export const mapToRequest = trigger => {
  const scope = trigger.segment.scope.value;
  const segment = trigger.segment[scope];
  const triggerObj = {
    scope: scope === 'user' ? 'user' : 'account',
    score_id: trigger.scoreProfile.value,
    segment_id: trigger.segment.value,
    custom_filter:
      !segment.operands || !segment.operands.length
        ? null
        : {
            type: segment.filterType.value,
            operands: segment.operands
          }
  };

  const schemaValidate = [
    {
      key: 'segment_id',
      message: 'Please select a segment'
    },
    {
      key: 'custom_filter',
      message: 'Missing conditions for filter alert',
      validate: (filter = { operands: [] }) =>
        filter !== null && !filter.operands.length
    }
  ];

  return isValid(schemaValidate, triggerObj);
};

export const isDone = trigger => trigger.segment.value;

const createSegment = (operands, scope, type) => {
  const segment = {
    scope,
    name: '',
    filter_definition: { type, operands }
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

const SegmentComponent = ({
  stepData,
  completeStep,
  segmentsStore,
  scoresStore
}) => {
  const { segment, scoreProfile } = stepData.value;
  const scope = segment.scope.value;
  const segmentObj = segment[scope];
  const segments = useArray([]);

  let _segment;

  if (segmentObj.operands) {
    _segment = createSegment(
      segmentObj.operands,
      scope,
      segmentObj.filterType.value
    );
  }

  const filterTypeOptions = LIST_TYPES.map(type => ({
    ...type,
    value: type.key
  }));

  const onUpdateFilter = () => {
    const newOperands = _segment.filter.toObject.operands;

    stepData.setValue({
      ...stepData.value,
      key: 'segment',
      segment: {
        ...stepData.value.segment,
        [scope]: {
          ...stepData.value.segment[scope],
          operands: newOperands
        }
      }
    });
  };

  const toggleFilter = () => {
    stepData.setValue({
      ...stepData.value,
      key: 'segment',
      segment: {
        ...stepData.value.segment,
        [scope]: {
          ...stepData.value.segment[scope],
          operands: segment.operands ? null : []
        }
      }
    });
  };

  const setSegment = newSegment => {
    const newStepData = {
      ...stepData.value,
      key: 'segment',
      segment: {
        ...newSegment,
        ...stepData.value.segment,
        scope: {
          value: newSegment.scope === 'account' ? 'group' : newSegment.scope
        },
        name: newSegment.name,
        label: newSegment.label,
        value: newSegment.value
      }
    };

    stepData.setValue(newStepData);
    completeStep();
  };

  const setFilterType = newType => {
    stepData.setValue({
      ...stepData.value,
      key: 'segment',
      segment: {
        ...stepData.value.segment,
        [scope]: {
          ...stepData.value.segment[scope],
          filterType: newType
        }
      }
    });
  };

  const previousState = usePrevious(stepData.value);
  useEffect(() => {
    const newScoreProfileId = scoreProfile && scoreProfile.value;
    const oldScoreProfileId =
      previousState &&
      previousState.scoreProfile &&
      previousState.scoreProfile.value;

    if (!newScoreProfileId || newScoreProfileId === oldScoreProfileId) {
      return;
    }

    segments.setValue([]);

    segmentsStore.segments
      .loadSegments(newScoreProfileId)
      .then(data =>
        segments.setValue(
          data.map(segment =>
            pick(segment, ['id', 'name', 'scope', 'score_id', 'default'])
          )
        )
      );
  }, [
    previousState,
    scoreProfile,
    segments,
    segmentsStore.segments,
    stepData.value
  ]);

  const filteredSegments = segments.value.map(segment => ({
    ...segment,
    value: segment.id,
    label: segment.name,
    group: `${capitalize(segment.scope)} segments`
  }));

  if (segment && segment.value && !segment.label && scoreProfile) {
    const newSegment = filteredSegments.find(
      ({ value, score_id }) =>
        value === segment.value && score_id === scoreProfile.value
    );

    if (
      newSegment &&
      newSegment.label !== segment.label &&
      newSegment.name !== segment.name
    ) {
      setSegment(newSegment);
    }
  }

  const options = [
    {
      label: 'User segments',
      options: filteredSegments.filter(({ scope }) => scope === 'user')
    },
    {
      label: 'Account segments',
      options: filteredSegments.filter(({ scope }) => scope === 'account')
    }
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
        {!_segment && (
          <div>
            <a className={styles.link} onClick={toggleFilter}>
              + add filter
            </a>
          </div>
        )}
        {_segment && (
          <div className={styles.filterBox}>
            <div className={styles.close}>
              <a onClick={toggleFilter}>
                <FontAwesomeIcon icon={faTimes} />
              </a>
            </div>
            <div className={styles.line}>
              <span>If the {scope} matches </span>
              <Select
                options={filterTypeOptions}
                value={segmentObj.filterType}
                onChange={setFilterType}
                placeholder={null}
                className={styles.selectScoreCondition}
              />
              <span> conditions</span>
            </div>
            <ConditionActivate
              scope={scope}
              segment={_segment}
              onUpdate={onUpdateFilter}
              filtersToAdd={['activation_rate']}
              lite
              noEvents
            />
          </div>
        )}
      </SectionContent>
    </Section>
  );
};

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore'
};

export default injectStores(stores)(SegmentComponent);
