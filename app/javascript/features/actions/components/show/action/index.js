import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Task from './task';
import Request from './postRequest';
import styles from './index.module.scss';
import { IconText } from 'components/new_table/cells';
import {
  Step,
  StepFlow,
  StepFlowSwitch,
} from 'features/actions/components/show/step';
import Intercom from './intercom';
import { height } from '@fortawesome/pro-solid-svg-icons/faTag';
import SegmentTrait from './segment_trait';
import SegmentEvent from './segment_event';
import SegmentAccountEvent from './segment_account_event';


const descriptions = {
  user: "Send a new user event to Segment using 'identify' call",
  account: "Send a new account event to Segment using 'group' call",
};

export default ({
  scope,
  isEdit,
  selectedConnection,
  stepData,
  stepProgress,
  ...props
}) => {
  const updateProgress = (newFlow) => {
    const newStepData = {
      ...stepData.value,
      key: newFlow,
      detail: {
        ...stepData.detail,
        key: newFlow,
      },
    };

    stepData.setValue(newStepData);
    stepProgress.setTrue();
  };

  const label = {
    timeline_event: 'Add Event',
    create_task: 'Create Task',
    daily: 'Daily',
    default: 'Action',
    edit: 'Choose action',
    realtime: 'Real-time',
    create_event: 'Event',
    create_trait: 'Trait',
  };

  const getText = () => {
    if (stepData.value.key === 'create_trait') {
      return scope === 'user' ? 'User trait' : 'Account trait';
    }
    return label[stepData.value.detail.key];
  };

  const getIcon = () => {
    if (stepData.value.key === 'create_trait') {
      return scope === 'user' ? (
        <FontAwesomeIcon icon="fa-user" />
      ) : (
        <FontAwesomeIcon icon="fa-doutone fa-building" />
      );
    }
    return icon(stepData.value.detail.key);
  };

  const preview = (
    <>
      <IconText text={getText()} icon={getIcon()} />
    </>
  );

  const stepFlows = {
    slack: () => (
      <StepFlowSwitch>
        <StepFlow
          flow="realtime"
          title={label.realtime}
          description="Immediate individual alerts"
          icon={icon('realtime')}
        />
        <StepFlow
          flow="daily"
          title="Daily summary"
          description="Rolled up into a summary"
          icon={icon('daily')}
        />
      </StepFlowSwitch>
    ),
    segment: () => (
      <StepFlowSwitch>
        {scope == 'user' ? (
          <StepFlow
            flow="create_event"
            title="Create event"
            height="150px"
            description="Create an event to be sent to Segment using 'track' call"
          >
            <SegmentEvent stepData={stepData} />
          </StepFlow>
        ) : null}

        {
          scope === 'group' && 
           <StepFlow
            flow="create_event"
            title="Create Account event"
            description="Create  an account event to be sent to segment using 'track call' "
         >
            <SegmentAccountEvent stepData={stepData} />
          </StepFlow>
        }

        <StepFlow
          flow="create_trait"
          title={`Create ${scope === 'user' ? 'user' : 'account'} trait`}
          description={
            scope === 'user' ? descriptions.user : descriptions.account
          }
        >
          <SegmentTrait stepData={stepData} />
        </StepFlow>
      </StepFlowSwitch>
    ),
    copper: () => (
      <StepFlowSwitch>
       
        <StepFlow
          flow="create_copper_accion"
          title="Create Copper Action"
          description="Put some description here"
        >
          {/* <SegmentTrait stepData={stepData} /> */}
          <div>
            Some content here 
          </div>
        </StepFlow>
      </StepFlowSwitch>
    ),
    hubspot: () => (
      <StepFlowSwitch>
        <StepFlow
          description="Create a task for owner of the contact or company"
          flow="create_task"
          title="Create task"
        >
          <Task stepData={stepData} />
        </StepFlow>
        <StepFlow
          description="Add an event to the timeline of a contact or company"
          flow="timeline_event"
          title="Add event"
        />
      </StepFlowSwitch>
    ),
    webhook: () => <Request stepData={stepData} stepProgress={stepProgress} />,
    intercom: () => {
      return (
        <Intercom
          stepData={{
            ...stepData,
            value: { ...stepData.value, key: selectedConnection },
          }}
          stepProgress={stepProgress}
        />
      );
    },
  };

  return (
    <Step
      description={
        selectedConnection !== 'webhook' && 'What action should be triggered?'
      }
      done={stepProgress.value}
      initialFlow={stepData.value.detail.key}
      isEdit={isEdit}
      number={3}
      onFlowChange={updateProgress}
      preview={preview}
      title={isEdit ? label.edit : label.default}
    >
      {selectedConnection && stepFlows[selectedConnection]()}
    </Step>
  );
};

const icon = (task) => {
  if (task === 'daily') {
    return (
      <FontAwesomeIcon
        style={{ color: styles.dailyColor }}
        icon="calendar-alt"
      />
    );
  }
  return (
    <FontAwesomeIcon style={{ color: styles.realtimeColor }} icon="bolt" />
  );
};
