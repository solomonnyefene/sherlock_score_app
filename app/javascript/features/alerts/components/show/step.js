import React from 'react';
import isArray from 'lodash/isArray';
import { useStateful } from 'react-hanger';
import classnames from 'classnames';

import BigButtonList from 'components/big_button_list';
import styles from './step.module.scss';

export const Step = ({
  children,
  description,
  done,
  initialFlow,
  isEdit,
  number,
  onFlowChange,
  preview,
  title
}) => {
  const directChildren = isArray(children) ? children : [children];
  const switchNodeIndex = directChildren.findIndex(
    node => node.type === StepFlowSwitch
  );

  const switchChildren = directChildren[switchNodeIndex]
    ? directChildren[switchNodeIndex].props.children
    : null;
  const switchNode = isArray(switchChildren) ? switchChildren : [];
  const nodesBeforeSwitch = directChildren.slice(0, switchNodeIndex);
  const nodesAfterSwitch = directChildren.slice(switchNodeIndex + 1);

  const buttons = switchNode.map(
    ({ props: { title, description, icon, comingSoon } }) => ({
      title,
      description,
      icon,
      disabled: comingSoon
    })
  );

  const flowToIndex = switchNode.reduce(
    (finalObj, currentSwitch, index) => ({
      ...finalObj,
      [currentSwitch.props.flow]: index
    }),
    {}
  );
  const selectedFlow = useStateful(flowToIndex[initialFlow]);
  const flow = switchNode[selectedFlow.value];

  return (
    <StepBox>
      <StepBoxHeader
        title={title}
        number={number}
        done={done}
        isEdit={isEdit}
        preview={preview}
      />
      {isEdit && (
        <>
          <Section>
            {description && <SectionTitle>{description}</SectionTitle>}
            <SectionContent>
              <BigButtonList
                buttons={buttons}
                onSelect={newFlowIndex => {
                  const { flow, comingSoon } = switchNode[newFlowIndex].props;
                  if (comingSoon) {
                    return;
                  }
                  selectedFlow.setValue(newFlowIndex);
                  onFlowChange(flow || newFlowIndex);
                }}
                initialIndex={flowToIndex[initialFlow]}
              />
            </SectionContent>
          </Section>
          {nodesBeforeSwitch}
          {flow}
          {nodesAfterSwitch}
        </>
      )}
    </StepBox>
  );
};

export const StepBox = props => <div className={styles.container} {...props} />;

export const StepBoxHeader = ({ done, number, title, isEdit, preview }) => (
  <div className={styles.titleSection}>
    <div className={styles.stepNumber}>
      <div className={classnames(styles.numberWrapper, done && styles.done)}>
        {number}
      </div>
      <div className={styles.title}>{title}</div>
    </div>
    {!isEdit && preview}
  </div>
);

export const StepFlowSwitch = props => <div {...props} />;

export const StepFlow = props => <div className={styles.stepFlow} {...props} />;

export const Section = props => (
  <section className={styles.section} {...props} />
);

export const SectionTitle = props => (
  <h3 className={styles.sectionTitle} {...props} />
);

export const SectionContent = props => (
  <div className={styles.content} {...props} />
);
