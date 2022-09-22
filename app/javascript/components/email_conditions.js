import React from 'react';
import Select from 'react-select';
import { inject } from 'mobx-react';

import ExpressionTree from '../features/filters/containers/expression_tree';
import Segment from '../features/segments/stores/models/segment';
import Step from '../features/emails/components/show/step';
import { DEFAULT_SEGMENT } from '../features/segments/constants/defaults';
import {
  Section,
  SectionContent,
  SectionTitle,
} from '../features/actions/components/show/step';

const createSegment = ({ operands, scope, type = 'and' }) => {
  const segment = {
    scope,
    name: '',
    filter_definition: { type, operands },
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

export const EmailConditions = ({
  isEdit,
  onUpdate,
  onUpdateScore,
  progress = false,
  scope: originalScope,
  scoreId,
  scores,
  stepData,
}) => {
  const scope = originalScope === 'account' ? 'group' : originalScope;
  const [segment] = React.useState(createSegment({ ...stepData, scope }));

  const profiles = scores.items.map((score) => ({
    label: score.name,
    value: score.id,
  }));
  const selectedProfile = profiles.find(({ value }) => value === scoreId);

  const handleUpdate = () => {
    onUpdate({
      operands: segment.filter.toObject.operands,
      type: segment.filter.type,
    });
  };

  const getPreview = (isEdit) => {
    if(!isEdit && segment.filter.flattenedNodes.length === 0){
      return 'Edit email to set conditions'
    }
     return <ExpressionTree
      expressionTree={segment.filter}
      operandsLimit={8}
      scope={scope}
      editable={isEdit? true : false}
      options={{
        listHeader: () => <div />,
      }}
    />
  }
  return (
    <Step
      done={progress}
      isEdit={isEdit}
      number={2}
      title="Entry Conditions"
      preview={getPreview(isEdit)}
    >
      <Section>
        <SectionContent>
          <ExpressionTree
            allEvents
            editable
            expressionTree={segment.filter}
            onOperatorChange={handleUpdate}
            onUpdate={handleUpdate}
            operandsLimit={8}
            scope={scope}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>In which score profile?</SectionTitle>
        <SectionContent>
          <Select
            className="max-w-sm"
            onChange={onUpdateScore}
            options={profiles}
            value={selectedProfile}
          />
        </SectionContent>
      </Section>
    </Step>
  );
};

export default inject('scoresStore')(({ scoresStore, ...props }) => (
  <EmailConditions scores={scoresStore.scores} {...props} />
));
