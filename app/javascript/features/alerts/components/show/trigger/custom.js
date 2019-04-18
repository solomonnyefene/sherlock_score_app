import React, { useEffect, useState } from "react";
import Select from "react-select";
import compose from "lib/compose";
import extend from "lodash/extend";
import Segment from "features/segments/stores/models/segment";
import find from "lodash/find";
import isNil from "lodash/isNil";
import { toJS } from 'mobx';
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
import Notification from "components/notification";
import to from "util/to";
import isValid from 'lib/isValid';

export const mapToRequest = (trigger) => {
  const custom = {
    scope: trigger.scopeTypes.value,
    custom_filter: trigger.filterDefinition.value,
  };

  const customSchemaValidate = [
    {
      key: "scope",
      message: "Please select a scope type"
    },
    {
      key: "custom_filter",
      message: "Please select a filter definition"
    }
  ];

  return isValid(customSchemaValidate, custom);
};

const stores = {
  activationsStore: "activationsStore"
};

const createSegment = (activation, scope) => {
  const segment = {
    scope,
    name: "Null segment",
    filter_definition: {
      type: "and",
      operands: activation ? toJS(activation.steps) : []
    }
  };

  return new Segment(null, extend({}, DEFAULT_SEGMENT, segment));
};

const loadSegment = async (activationsStore, scope) => {
  const activations = await activationsStore.activations.loadActivations();

  const activation = find(
    activations,
    _activation => _activation.scope === scope
  );

  const isCreate = isNil(activation);

  return !isCreate && activation && createSegment(activation, scope);
};

const CustomComponent = ({ stepData, completeStep, activationsStore }) => {
  const [state, setState] = useState();
  const notification = Notification.useNotification();
  const _scope = "user";

  const didUpdated = () => {
    const onInit = async () => {
      const [segment, err] = await to(loadSegment(activationsStore, _scope));

      if (err) {
        notification.error("Error to load segment");
        return;
      }

      setState({
        segment
      });
    };

    onInit();
  };

  useEffect(didUpdated, []);

  const optionsScopeType = SCOPES.map(scope => ({
    value: scope === "group" ? "account" : scope,
    label: scope === "group" ? "account" : scope
  }));

  const optionsFilterDefinition = LIST_TYPES.map(type => ({
    ...type,
    value: type.key
  }));

  const setFilterDefinition = filterDefinition => {
    stepData.setValue({
      ...stepData.value,
      key: "custom",
      filterDefinition
    });

    completeStep();
  };

  const setScopeType = scopeTypes => {
    // TODO: added dialog
    stepData.setValue({
      ...stepData.value,
      key: "custom",
      scopeTypes
    });

    completeStep();
  };

  const onSaveConditionActivate = () => {
    debugger;
  };

  const onCancelConditionActivate = () => {
    debugger;
  };

  const onDeleteConditionActivate = () => {
    debugger;
  };

  return (
    <Section>
      <SectionTitle>Get an alert when...</SectionTitle>
      <SectionContent>
        <div className={styles.line}>
          <span>Any </span>
          <Select
            options={optionsScopeType}
            value={stepData.value.scopeTypes}
            onChange={setScopeType}
          />
          <span> matches </span>
          <Select
            options={optionsFilterDefinition}
            value={stepData.value.filterDefinition}
            onChange={setFilterDefinition}
          />
          <span> conditions</span>
        </div>
        {state && state.segment && (
          <ConditionActivate
            scope={_scope}
            segment={state.segment}
            isCreate={false}
            onSave={onSaveConditionActivate}
            onCancel={onCancelConditionActivate}
            onDelete={onDeleteConditionActivate}
            lite={true}
          />
        )}
      </SectionContent>
    </Section>
  );
};

export default compose(
  injectStores(stores),
  observer
)(({ stepData, completeStep, activationsStore }) => (
  <CustomComponent
    stepData={stepData}
    completeStep={completeStep}
    activationsStore={activationsStore}
  />
));
