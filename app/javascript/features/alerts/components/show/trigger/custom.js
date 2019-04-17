import React from "react";
import Select from "react-select";
import {
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import { SCOPES, LIST_TYPES } from 'features/filters/constants';
import styles from "./custom.scss";

export default ({ stepData, completeStep }) => {

  const optionsAccount = SCOPES.map(scope => ({value: scope, label: scope === 'group' ? 'account' : scope }))

  const optionsTypes = LIST_TYPES.map(type => ({...type, value: type.key}))

  const setSegment = newCustom => {

    // TODO
    console.log(newCustom);

    completeStep();
  };

  return (
    <Section>
      <SectionTitle>Get an alert when...</SectionTitle>
      <SectionContent>
        <div className={styles.line}>
          <span>Any </span>
          <Select
            options={optionsAccount}
            value={stepData.value.segment}
            onChange={setSegment}
          />
          <span> matches </span>
          <Select
            options={optionsTypes}
            value={stepData.value.segment}
            onChange={setSegment}
          />
          <span> conditions</span>
        </div>
        <div>+ conditions</div>
      </SectionContent>
    </Section>
  );
};
