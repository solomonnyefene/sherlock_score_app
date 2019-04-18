import React, { useEffect, useState } from "react";
import Select from "react-select";
import compose from "lib/compose";
import extend from "lodash/extend";
import Segment from "features/segments/stores/models/segment";
import find from "lodash/find";
import isNil from "lodash/isNil";
import { toJS } from 'mobx';
import { useStateful, useOnMount } from 'react-hanger';
import {
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import { DEFAULT_SEGMENT } from "features/segments/constants/defaults";
import { SCOPES, LIST_TYPES } from "features/filters/constants";
import styles from "./custom.scss";
import ConditionActivate from "features/activation/components/index";
import { injectStores } from "lib/stores";
import { observer } from "mobx-react";
import to from "util/to";
import isValid from 'lib/isValid';

export const mapToRequest = (trigger) => {
  const scope = trigger.custom.scope.value;

  const custom = {
    scope: scope === 'user' ? scope : 'account',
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
      validate: filter => !filter.operands.length,
    },
  ];

  return isValid(customSchemaValidate, custom);
};

const stores = {
  activationsStore: "activationsStore"
};

const createSegment = (operands, scope, type) => {
  console.log(operands, scope, type);

  const segment = {
    scope,
    name: '',
    filter_definition: {
      type,
      operands: operands ? toJS(operands) : [],
    },
  };

  return new Segment(null, extend({}, DEFAULT_SEGMENT, segment));
};

const Custom = ({ stepData, completeStep, activationsStore }) => {
  const filterScope = stepData.value.custom.scope;
  const filterType = stepData.value.custom[filterScope.value].type;
  
  const scope = filterScope.value;
  const type = filterType.value;
  const operands = stepData.value.custom[scope].operands;
  const segment = createSegment(operands, scope, type)

  const scopeOptions = SCOPES.map(scopeName => ({
    value: scopeName,
    label: scopeName === 'group' ? 'account' : scopeName,
  }));

  const typeOptions = LIST_TYPES.map(type => ({
    ...type,
    value: type.key,
  }));

  const setType = newType => {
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

    completeStep();
  };

  const setScope = newScope => {
    stepData.setValue({
      ...stepData.value,
      key: 'custom',
      custom: {
        ...stepData.value.custom,
        scope: newScope,
      }
    });

    completeStep();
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

    completeStep();
  };

  return (
    <Section>
      <SectionTitle>Get an alert when...</SectionTitle>
      <SectionContent>
        <div className={styles.line}>
          <span>Any </span>
          <Select
            options={scopeOptions}
            value={filterScope}
            onChange={setScope}
            placeholder={null}
          />
          <span> matches </span>
          <Select
            options={typeOptions}
            value={filterType}
            onChange={setType}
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
      </SectionContent>
    </Section>
  );
};

export default Custom;
