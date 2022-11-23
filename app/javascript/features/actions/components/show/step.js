import React from 'react';
import classnames from 'classnames';
import isArray from 'lodash/isArray';
import { useStateful } from 'react-hanger';

import BigButtonList from 'components/big_button_list';
import Subheading from 'components/subheading';
import Title from 'components/title';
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
  title,
}) => {
  const directChildren = isArray(children) ? children : [children];
  const switchNodeIndex = directChildren.findIndex(
    (node) => node && node.type === StepFlowSwitch
  );

  const switchChildren = directChildren[switchNodeIndex]
    ? directChildren[switchNodeIndex].props.children
    : null;
  const switchNode = isArray(switchChildren)
    ? switchChildren.filter(Boolean)
    : [];
  const nodesBeforeSwitch = directChildren.slice(0, switchNodeIndex);
  const nodesAfterSwitch = directChildren.slice(switchNodeIndex + 1);
  const buttons = switchNode.map(
    ({ props: { badge, description, icon, title } }) => ({
      badge,
      description,
      icon,
      title,
    })
  );
  const flowToIndex = switchNode.reduce(
    (finalObj, currentSwitch, index) => ({
      ...finalObj,
      [currentSwitch.props.flow]: index,
    }),
    {}
  );
  const selectedFlow = useStateful(flowToIndex[initialFlow]);
  const flow = switchNode[selectedFlow.value];

  const onSelect = (newFlowIndex) => {
    const { badge, flow } = switchNode[newFlowIndex].props;
    if (badge === 'coming-soon') return;

    selectedFlow.setValue(newFlowIndex);
    onFlowChange(flow || newFlowIndex);
  };

  return (
    <StepBox>
      <StepBoxHeader
        done={done}
        isEdit={isEdit}
        number={number}
        preview={preview}
        title={title}
      />
      {isEdit && (
        <>
          {Boolean(buttons.length) && (
            <Section>
              {description && <SectionTitle>{description}</SectionTitle>}
              <SectionContent>
                <BigButtonList
                  buttons={buttons}
                  initialIndex={flowToIndex[initialFlow]}
                  onSelect={onSelect}
                />
              </SectionContent>
            </Section>
          )}
          {nodesBeforeSwitch}
          {flow}
          {nodesAfterSwitch}
        </>
      )}
    </StepBox>
  );
};

export const StepBox = (props) => (
  <div className={styles.container} {...props} />
);

export const StepBoxHeader = ({ done, number, title, isEdit, preview }) => (
  <div className={styles.titleSection}>
    <div
      css={{
        flex: '0 1 40%',
        padding: '0 10px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div className={classnames(styles.numberWrapper, done && styles.done)}>
        {number}
      </div>
      <h1 className="pl-4 mt-2 mb-2 text-xl font-bold leading-6">{title}</h1>
    </div>
    {!isEdit && preview}
  </div>
);

export const StepFlowSwitch = (props) => <div {...props} />;

export const StepFlow = (props) => (
  <div className={styles.stepFlow} {...props} />
);

export const Section = (props) => (
  <section className={styles.section} {...props} />
);

export const SectionTitle = (props) => (
  <Subheading
    css={{
      marginTop: 0,
      marginBottom: props.marginBottom || '2rem',
    }}
    {...props}
  />
);

export const SectionContent = (props) => (
  <div className={{ marginBottom: props.marginBottom || '1rem' }} {...props} />
);
