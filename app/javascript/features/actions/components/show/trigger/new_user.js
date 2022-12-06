import React from 'react';
import Select from 'react-select';
import isNil from 'lodash/isNil';
import Segment from 'features/segments/stores/models/segment';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/alerts/components/show/step';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { LIST_TYPES } from 'features/filters/constants';
import styles from './new_user.module.scss';
import ConditionActivate from 'features/activation/components/index';
import isValid from 'lib/is_valid';
import BigButtonList from 'components/big_button_list';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes } from 'start_up/FontAwesome';

export const mapToRequest = (trigger) => {
  const new_user = trigger.new_user;
  const { operands } = new_user;

  const triggerObj = {
    scope: 'user',
    new_user_action: new_user.type,
    custom_filter:
      !operands || !operands.length
        ? null
        : {
            type: new_user.filterType.value,
            operands,
          },
  };

  const customSchemaValidate = [
    {
      key: 'scope',
      message: 'Please select a scope type',
    },
    {
      key: 'new_user_action',
      message: 'Please select action',
    },
    {
      key: 'custom_filter',
      message: 'Missing conditions for custom alert',
      validate: (filter = { operands: [] }) =>
        filter !== null && !filter.operands.length,
    },
  ];

  return isValid(customSchemaValidate, triggerObj);
};

export const isDone = () => true;

const createSegment = (operands, scope, type) => {
  const segment = {
    scope,
    name: '',
    filter_definition: { type, operands },
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

const NewUsers = ({ stepData }) => {
  const { new_user, custom } = stepData.value;
  const scope = new_user.scope;
  const userType = new_user.type;
  const filterTypeObj = new_user.filterType;
  const filterType = filterTypeObj.value;
  const operands = new_user.operands || custom[scope].operands;
  let segment;
  if (operands) {
    segment = createSegment(operands, scope, filterType);
  }

  const setNewStepData = (newStepData) =>
    stepData.setValue({
      ...stepData.value,
      key: 'new_user',
      new_user: {
        ...stepData.value.new_user,
        ...newStepData,
      },
    });

  const toggleFilter = () => {
    setNewStepData({
      operands: operands ? null : [],
    });
  };

  const filterTypeOptions = LIST_TYPES.map((type) => ({
    ...type,
    value: type.key,
  }));

  const setFilterType = (newType) =>
    setNewStepData({
      ...stepData.value.new_user,
      filterType: newType,
    });

  const onUpdateFilter = () =>
    setNewStepData({
      operands: segment.filter.toObject.operands,
    });
  const SIGNED_UP = 'signed_up';
  const JOINED_ACCOUNT = 'joined_account';
  const setType = (type) =>
    setNewStepData({
      type,
    });

  return (
    <Section>
      <SectionTitle>Trigger an action when:</SectionTitle>
      <SectionContent>
        <BigButtonList
          className={styles.secondRow}
          buttons={[
            {
              title: 'New user is created',
              value: SIGNED_UP,
            },
            {
              title: 'User joins existing account',
              value: JOINED_ACCOUNT,
            },
          ]}
          onSelect={setType}
          selected={userType !== 'signed_up' ? JOINED_ACCOUNT : SIGNED_UP}
          controlled
        />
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
              <span>If the user matches </span>
              <Select
                options={filterTypeOptions}
                value={filterTypeObj}
                onChange={setFilterType}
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
          </div>
        )}
      </SectionContent>
    </Section>
  );
};

export default NewUsers;
