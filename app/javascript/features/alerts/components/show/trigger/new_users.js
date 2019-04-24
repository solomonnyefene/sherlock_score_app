import React from "react";
import Select from "react-select";
import isNil from "lodash/isNil";
import Segment from "features/segments/stores/models/segment";
import {
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import { DEFAULT_SEGMENT } from "features/segments/constants/defaults";
import { LIST_TYPES } from "features/filters/constants";
import styles from "./new_users.scss";
import ConditionActivate from "features/activation/components/index";
import isValid from 'lib/isValid';
import BigButtonList from "components/big_button_list";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes } from 'start_up/FontAwesome';

export const mapToRequest = (trigger) => {
  const scope = trigger.new_users.scope;
  const new_users = trigger.new_users;
  const { operands } = new_users;

  const triggerObj = {
    scope: 'user',
    type: scope === 'user' ? 'new_user' : 'new_account',
    new_user_action: new_users.type,
    custom_filter: (!operands || !operands.length) ? null : {
      type: new_users.filterType.value,
      operands: operands,
    },
  };

  return triggerObj;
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

const NewUsers = ({ stepData, completeStep }) => {
  const { new_users } = stepData.value;
  const scope = new_users.scope;
  const userType = new_users.type;
  const filterTypeObj = new_users.filterType;
  const filterType = filterTypeObj.value;
  const operands = new_users.operands;

  let segment;
  if (operands) {
    segment = createSegment(operands, scope, filterType);
  }

  const setNewStepData = newStepData => stepData.setValue({
    ...stepData.value,
    key: 'new_users',
    new_users: {
      ...stepData.value.new_users,
      ...newStepData,
    },
  });

  const toggleFilter = () => setNewStepData({
      operands: operands ? null : [],
  });

  const filterTypeOptions = LIST_TYPES.map(type => ({
    ...type,
    value: type.key,
  }));

  const setFilterType = newType => setNewStepData({
      ...stepData.value.new_users,
      filterType: newType,
  });

  const onUpdateFilter = () => setNewStepData({
      operands: segment.filter.toObject.operands,
  });
  const SIGNED_UP = 'signed_up';
  const JOINED_ACCOUNT = 'joined_account';
  const setType = type =>
    setNewStepData({
      type,
    });

  return (
    <Section>
      <SectionTitle>Get an alert when user.</SectionTitle>
      <SectionContent>
        <BigButtonList
          className={styles.secondRow}
          buttons={[{
            title: 'Creates a new account',
            value: SIGNED_UP,
          }, {
            title: 'Joins an existing account',
            value: JOINED_ACCOUNT
          }]}
          onSelect={setType}
          selected={ userType !== 'signed_up' ?
            JOINED_ACCOUNT :
            SIGNED_UP
          }
          controlled
        />
        { !segment && (
          <div>
            <a className={styles.link} onClick={toggleFilter}>+ add filter</a>
          </div>
        )}
        { segment && (
          <div className={styles.filterBox}>
            <div className={styles.close}>
              <a onClick={toggleFilter}>
                <FontAwesomeIcon
                  icon={faTimes}
                />
              </a>
            </div>
            <div className={styles.line}>
              <span>If the user matches </span>
              <Select
                options={filterTypeOptions}
                value={filterTypeObj}
                onChange={setFilterType}
                placeholder={null}
              />
              <span> conditions</span>
            </div>
            <ConditionActivate
              scope={scope}
              segment={segment}
              onUpdate={onUpdateFilter}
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
