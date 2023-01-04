import React from 'react';
import Select from 'react-select';
import isNil from 'lodash/isNil';
import Segment from 'features/segments/stores/models/segment';
import isNumber from 'lodash/isNumber';
import isEmpty from 'lodash/isEmpty';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/alerts/components/show/step';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES, LIST_TYPES } from 'features/filters/constants';
import styles from './score.module.scss';
import ConditionActivate from 'features/activation/components/index';
import isValid from 'lib/is_valid';
import { COMPARE_TO_OPTIONS } from 'features/filters/components/edit/trend_editor';
import Input from 'components/input';
import { faTimes } from 'start_up/FontAwesome';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export const mapToRequest = trigger => {
  const scope = trigger.score.scope.value;
  const score = trigger.score[scope];

  const filters = {
    increase: {
      type: 'score_trend',
      negate: false,
      comparison_mode: 'greater_than_or_equal_to',
      compare_to: score.compare.value
    },
    decrease: {
      type: 'score_trend',
      negate: true,
      comparison_mode: 'greater_than_or_equal_to',
      compare_to: score.compare.value
    },
    rise: {
      type: 'score',
      negate: false,
      comparison_mode: 'greater_than'
    },
    drop: {
      type: 'score',
      negate: false,
      comparison_mode: 'less_than'
    }
  };

  const triggerObj = {
    scope: scope === 'user' ? 'user' : 'account',
    score_filter: {
      ...filters[score.type.value],
      comparison_string: score.amount,
      score_id: trigger.scoreProfile.value
    },
    custom_filter:
      !score.operands || !score.operands.length
        ? null
        : {
            type: score.filterType.value,
            operands: score.operands
          }
  };

  const scoreSchemaValidate = [
    {
      key: 'scope',
      message: 'Please select a scope type'
    },
    {
      key: 'score_filter',
      message: 'Please input amount comparison',
      validate: (filter = {}) =>
        isNaN(filter.comparison_string) || !isNumber(filter.comparison_string)
    },
    {
      key: 'custom_filter',
      message: 'Missing conditions for custom alert',
      validate: (filter = { operands: [] }) =>
        filter !== null && !filter.operands.length
    }
  ];

  return isValid(scoreSchemaValidate, triggerObj);
};

export const isDone = trigger => {
  const scope = trigger.score.scope.value;
  const score = trigger.score[scope];
  return Boolean(score && score.type && !isNil(score.amount));
};

const createSegment = (operands, scope, type) => {
  const segment = {
    scope,
    name: '',
    filter_definition: { type, operands }
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

const Score = ({ stepData }) => {
  const scopeObj = stepData.value.score.scope;
  const scoreObj = stepData.value.score[scopeObj.value];
  const scoreTypeObj = scoreObj.type;
  const filterTypeObj = scoreObj.filterType;
  const compareToObj = scoreObj.compare;

  const scope = scopeObj.value;
  const scoreType = scoreTypeObj.value;
  const filterType = filterTypeObj.value;
  const compare = compareToObj.value;
  const operands = stepData.value.score[scope].operands;

  let segment;
  if (operands) {
    segment = createSegment(operands, scope, filterType);
  }

  const toggleFilter = () => {
    stepData.setValue({
      ...stepData.value,
      key: 'score',
      score: {
        ...stepData.value.score,
        [scope]: {
          ...stepData.value.score[scope],
          operands: operands ? null : []
        }
      }
    });
  };

  const scopeOptions = SCOPES.map(scopeName => ({
    value: scopeName,
    label: scopeName === 'group' ? 'account' : scopeName
  }));

  const setScope = newScope => {
    stepData.setValue({
      ...stepData.value,
      key: 'score',
      score: {
        ...stepData.value.score,
        scope: newScope
      }
    });
  };

  const scoreTypeOptions = [
    {
      value: 'increase',
      label: 'increases by'
    },
    {
      value: 'decrease',
      label: 'decreases by'
    },
    {
      value: 'rise',
      label: 'rises above'
    },
    {
      value: 'drop',
      label: 'drops below'
    }
  ];

  const setScoreType = newType => {
    stepData.setValue({
      ...stepData.value,
      key: 'score',
      score: {
        ...stepData.value.score,
        [scope]: {
          ...stepData.value.score[scope],
          type: newType
        }
      }
    });
  };

  const filterTypeOptions = LIST_TYPES.map(type => ({
    ...type,
    value: type.key
  }));

  const setFilterType = newType => {
    stepData.setValue({
      ...stepData.value,
      key: 'score',
      score: {
        ...stepData.value.score,
        [scope]: {
          ...stepData.value.score[scope],
          filterType: newType
        }
      }
    });
  };

  const onUpdateFilter = () => {
    const newOperands = segment.filter.toObject.operands;

    stepData.setValue({
      ...stepData.value,
      key: 'score',
      score: {
        ...stepData.value.score,
        [scope]: {
          ...stepData.value.score[scope],
          operands: newOperands
        }
      }
    });
  };

  const setScoreCompare = newCompare => {
    stepData.setValue({
      ...stepData.value,
      key: 'score',
      score: {
        ...stepData.value.score,
        [scope]: {
          ...stepData.value.score[scope],
          compare: newCompare
        }
      }
    });
  };

  const setAmount = event => {
    const value = event.target.value;

    // stepData.setValue({
    //   ...stepData.value,
    //   key:'score',
    //   score: {
    //     ...stepData.value.score,
    //     [scope]: {
    //       ...stepData.value.score[scope],
    //       amount: parseInt(value)
    //     }
    //   }
    // });
    
    stepData = {
      ...stepData,
      value: {
        ...stepData.value,
        score:{
          ...stepData.value.score,
          [scope]:{
            ...stepData.value.score[scope],
            amount: parseInt(value)
          }
        }
      }
    }
  };

  const isTrend = scoreType === 'increase' || scoreType === 'decrease';

  return (
    <Section>
      <SectionTitle>Trigger an action when...</SectionTitle>
      <SectionContent>
        <div className={styles.line}>
          <span>Any </span>
          <Select
            options={scopeOptions}
            value={scopeObj}
            onChange={setScope}
            placeholder={null}
            className={styles.selectScope}
          />
          <span> score </span>
          <Select
            options={scoreTypeOptions}
            value={scoreTypeObj}
            onChange={setScoreType}
            placeholder={null}
            className={styles.selectScoreType}
          />
          {isTrend && <span> at least</span>}
          <Input
            className={styles.inputNumber}
            type="number"
            onChange={setAmount}
            value={scoreObj.amount.toString()}
          />
          {isTrend && (
            <Select
              options={COMPARE_TO_OPTIONS}
              value={compareToObj}
              onChange={setScoreCompare}
              placeholder={null}
              className={styles.selectScoreCompare}
            />
          )}
          {!isTrend && <span> points</span>}
        </div>
        {!segment && (
          <div>
            <a className={styles.link} onClick={toggleFilter}>
              + add filter
            </a>
          </div>
        )}
        {segment && (
          <div className={styles.filterBox}>
            <div className={styles.close}>
              <a onClick={toggleFilter}>
                <FontAwesomeIcon icon={faTimes} />
              </a>
            </div>
            <div className={styles.line}>
              <span>If the {scope} matches </span>
              <Select
                className={styles.selectScoreCondition}
                options={filterTypeOptions}
                value={filterTypeObj}
                onChange={setFilterType}
                placeholder={null}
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
          </div>
        )}
      </SectionContent>
    </Section>
  );
};

export default Score;
