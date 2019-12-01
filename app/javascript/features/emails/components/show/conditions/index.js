import React from 'react';
import Select from 'react-select';
import extend from 'lodash/extend';

import { injectStores } from 'lib/stores';
import { css } from 'components/styling';
import Step from 'features/emails/components/show/step';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/alerts/components/show/step';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import Segment from 'features/segments/stores/models/segment';
import ExpressionTree from 'features/filters/containers/expression_tree';

const Conditions = ({ scoresStore, stepData, stepProgress, isEdit, scope }) => {
  const mappedScoreProfiles = scoresStore.scores.items.map(score => ({
    value: score.id,
    label: score.name
  }));

  const segment = new Segment(null, extend({}, DEFAULT_SEGMENT));

  return (
    <Step
      number={2}
      title="Entry conditions"
      done={stepProgress.value}
      isEdit={isEdit}
    >
      <Section>
        <SectionTitle>
          Where an {scope === 'group' ? 'account' : 'user'}...
        </SectionTitle>
        <SectionContent>
          <ExpressionTree
            editable
            scope={scope}
            operandsLimit={8}
            expressionTree={segment.filter}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>In which score profile?</SectionTitle>
        <SectionContent>
          <Select
            options={mappedScoreProfiles}
            css={css`
              max-width: 200px;

              & > div > div > div:first-child {
                overflow: visible;
              }
            `}
          />
        </SectionContent>
      </Section>
    </Step>
  );
};

const stores = {
  scoresStore: 'scoresStore'
};

export default injectStores(stores)(Conditions);
