import React from 'react';
import Select from 'react-select';
import Segment from 'features/segments/stores/models/segment';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/alerts/components/show/step';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES, LIST_TYPES } from 'features/filters/constants';
import styles from './custom.module.scss';
import ConditionActivate from 'features/activation/components/index';
import isValid from 'lib/is_valid';

export const mapToRequest = (trigger) => {
  const scope = trigger.custom.scope.value;

  const custom = {
    scope: scope === 'user' ? 'user' : 'account',
    custom_filter: {
      type: trigger.custom[scope].type.value,
      operands: trigger.custom[scope].operands,
    },
  };

  const customSchemaValidate = [
    {
      key: 'scope',
      message: 'Please select a scope type',
    },
    {
      key: 'custom_filter',
      message: 'Missing conditions for custom alert',
      validate: (filter) => !filter.operands.length,
    },
  ];

  return isValid(customSchemaValidate, custom);
};

export const isDone = (trigger) => {
  const scope = trigger.custom.scope.value;
  return Boolean(trigger.custom[scope].operands.length);
};

const createSegment = (operands, scope, type) => {
  const segment = {
    scope,
    name: '',
    filter_definition: { type, operands },
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

const Custom = ({ stepData, completeStep }) => {
  const filterScope = stepData.value.custom.scope;
  const filterType = stepData.value.custom[filterScope.value].type;

  const scope = filterScope.value;
  const type = filterType.value;
  const operands = stepData.value.custom[scope].operands;
  const segment = createSegment(operands, scope, type);

  const scopeOptions = SCOPES.map((scopeName) => ({
    value: scopeName,
    label: scopeName === 'group' ? 'account' : scopeName,
  }));

  const typeOptions = LIST_TYPES.map((type) => ({
    ...type,
    value: type.key,
  }));

  const setType = (newType) => {
    stepData.setValue({
      ...stepData.value,
      key: 'custom',
      custom: {
        ...stepData.value.custom,
        [scope]: {
          ...stepData.value.custom[scope],
          type: newType,
        },
      },
    });
  };

  const setScope = (newScope) => {
    stepData.setValue({
      ...stepData.value,
      key: 'custom',
      custom: {
        ...stepData.value.custom,
        scope: newScope,
      },
    });

    completeStep(!stepData.value.custom[newScope.value].operands.length);
  };

  const onUpdateFilter = () => {
    const newOperands = segment.filter.toObject.operands;

    stepData.setValue({
      ...stepData.value,
      key: 'custom',
      custom: {
        ...stepData.value.custom,
        [scope]: {
          ...stepData.value.custom[scope],
          operands: newOperands,
        },
      },
    });

    completeStep(!newOperands.length);
  };

  return (
    <Section>
      <SectionTitle>Trigger an action when...</SectionTitle>
      <SectionContent>
        <div className={styles.line}>
          <span>Any </span>
          <Select
            options={scopeOptions}
            value={filterScope}
            onChange={setScope}
            placeholder={null}
            className={styles.selectScope}
          />
          <span> matches </span>
          <Select
            options={typeOptions}
            value={filterType}
            onChange={setType}
            placeholder={null}
            className={styles.selectScoreCondition}
          />
          <span> conditions</span>
        </div>
        <ConditionActivate
          allEvents
          scope={scope}
          segment={segment}
          onUpdate={onUpdateFilter}
          filtersToAdd={['activation_rate']}
          lite
          noEvents
        />
      </SectionContent>
    </Section>
  );
};

export default Custom;
