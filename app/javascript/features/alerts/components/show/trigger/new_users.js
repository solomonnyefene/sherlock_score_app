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
import { SCOPES, LIST_TYPES } from "features/filters/constants";
import styles from "./new_users.scss";
import ConditionActivate from "features/activation/components/index";
import isValid from 'lib/isValid';
import { COMPARE_TO_OPTIONS } from "features/filters/components/edit/trend_editor";
import BigButtonList from "components/big_button_list";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTimes } from 'start_up/FontAwesome';

export const mapToRequest = (trigger) => {
  const scope = trigger.new_users.scope;
  const new_users = trigger.new_users[scope];
  const { operands } = new_users;

  const triggerObj = {
    scope: scope === 'user' ? 'user' : 'account',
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
  const schema = {
    newUser: {
      user: { operands: [], type: null },
      account: { operands: [], type: null },
      scope: '',
      type: ''
    }
  }

  const { new_users } = stepData.value;
  const scope = new_users.scope;
  const userType = new_users.user.type;
  const filterTypeObj = new_users[scope].filterType;
  const filterType = filterTypeObj.value;
  const operands = new_users[scope].operands;

  let segment;
  if (operands) {
    segment = createSegment(operands, scope, filterType);
  }

  const toggleFilter = () => {
    stepData.setValue({
      ...stepData.value,
      key: 'new_users',
      new_users: {
        ...stepData.value.new_users,
        [scope]: {
          ...stepData.value.new_users[scope],
          operands: operands ? null : [],
        },
      },
    });
  };

  const filterTypeOptions = LIST_TYPES.map(type => ({
    ...type,
    value: type.key,
  }));

  const setFilterType = newType => {
    stepData.setValue({
      ...stepData.value,
      key: 'new_users',
      new_users: {
        ...stepData.value.new_users,
        [scope]: {
          ...stepData.value.new_users[scope],
          filterType: newType,
        },
      },
    });
  };

  const onUpdateFilter = () => {
    const newOperands = segment.filter.toObject.operands;

    stepData.setValue({
      ...stepData.value,
      key: 'new_users',
      new_users: {
        ...stepData.value.new_users,
        [scope]: {
          ...stepData.value.new_users[scope],
          operands: newOperands,
        },
      },
    });
  };

  const USER_INDEX = 0;
  const GROUP_INDEX = 1;
  const setScope = index => {
    let newScope = 'user';
    if (USER_INDEX !== index) {
      newScope = 'group';
    }

    stepData.setValue({
      ...stepData.value,
      key: 'new_users',
      new_users: {
        ...stepData.value.new_users,
        scope: newScope,
      },
    });
  };
  const scopeButtons = [{
    title: 'a new user...'
  }, {
    title: 'a new account...'
  }];

  const CREATED_INDEX = 0;
  const JOINED_INDEX = 1;
  const setType = index => {
    let newType = 'signed_up';
    if (index !== CREATED_INDEX) {
      newType = 'joined_account';
    }

    stepData.setValue({
      ...stepData.value,
      key: 'new_users',
      new_users: {
        ...stepData.value.new_users,
        [scope]: {
          ...stepData.value.new_users[scope],
          type: newType,
        },
      },
    });
  };
  const secondSectionButtons = [{
    title: 'is created'
  }];

  if (scope === 'user') {
    secondSectionButtons.push({
      title: 'joins an account'
    });
  }

  return (
    <Section>
      <SectionTitle>Get an alert when...</SectionTitle>
      <SectionContent>
        <BigButtonList
          buttons={scopeButtons}
          onSelect={setScope}
          selected={scope === 'user' ? USER_INDEX : GROUP_INDEX}
          controlled
        />
        <BigButtonList
          className={styles.secondRow}
          buttons={secondSectionButtons}
          onSelect={setType}
          selected={
            (scope === 'user' && userType !== 'signed_up') ?
            JOINED_INDEX :
            CREATED_INDEX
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
              <span>If the {scope} matches </span>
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
            />
          </div>
        )}
      </SectionContent>
    </Section>
  );
};

export default NewUsers;
