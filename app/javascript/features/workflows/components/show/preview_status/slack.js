import * as Triggers from 'features/workflows/components/show/trigger/index';
import React from 'react';
import map from 'lodash/map';
import to from 'util/to';

import SlackMessagePreview from './slack_preview';
import api from 'api';
import equal from 'deep-equal';
import traitsStore from '../../../../traits/stores/traits';
import { DISPLAY_TRAITS } from '../../../constants';
import {
  SectionContent,
  SectionTitle
} from 'features/workflows/components/show/step';
import { previewPath } from './../../../routes/helpers';

export default class SlackPreview extends React.Component {
  state = {
    isLoading: false,
    nonFirstLoad: undefined,
    slackMessage: {}
  };

  getScope() {
    const {
      stepData: { trigger },
      workflow: { scope }
    } = this.props;

    return (
      (trigger &&
        trigger.value &&
        trigger.value.key &&
        trigger.value[trigger.value.key] &&
        trigger.value[trigger.value.key].scope &&
        trigger.value[trigger.value.key].scope.value) ||
      scope ||
      'user'
    );
  }

  getPayloadTrigger(trigger) {
    const base = {
      filter_type: trigger.key,
      score_id: trigger.scoreProfile.value
    };

    return {
      ...base,
      ...Triggers[trigger.key].mapToRequest(trigger)
    };
  }

  getPayload(newTraits) {
    const { workflow = {}, stepData, workflowTitle = {} } = this.props;

    let {
      channel: {
        value: {
          connectionAuthorizationId: connection_authorization_id,
          key: channel,
          slackChannel: { value: slack_channel_id }
        }
      },
      frequency: {
        value: { key: frequency }
      },
      traits: {
        value: { display }
      }
    } = stepData;

    if (newTraits) {
      display = newTraits;
    }

    const scope = this.getScope();
    const display_traits = display[scope] ? map(display[scope], 'value') : null;

    return {
      workflow: {
        alert: {
          ...workflow,
          display_traits,
          frequency,
          name: workflowTitle.value || 'Preview Action',
          ...this.getPayloadTrigger(stepData.trigger.value)
        },
        target: {
          connection_authorization_id,
          detail: {
            channel_id: slack_channel_id
          },
          name: channel
        }
      }
    };
  }

  fetchPreview(newTraits) {
    try {
      const payload = this.getPayload(newTraits);
      return api.post(previewPath(), payload);
    } catch (error) {
      return new Promise(() => {
        throw new Error(error.message);
      });
    }
  }

  async loadPreview(newTraits) {
    const { showPreview, setIsError } = this.props;
    this.setNonFirstLoad();

    if (showPreview) {
      setIsError(false);
      this.setState(state => ({ ...state, isLoading: true }));

      const [slackMessage = {}, err] = await to(this.fetchPreview(newTraits));
      const hasError =
        !!err || (slackMessage.status && slackMessage.status === 400);
      if (hasError) {
        setIsError(true);
        return;
      }

      setIsError(false);
      this.setState(state => ({
        ...state,
        slackMessage,
        isLoading: false
      }));
    }
  }

  fetchTraits() {
    try {
      traitsStore.traits.loadTraits();
    } catch (error) {
      return new Promise(() => {
        throw new Error(error.message);
      });
    }
  }

  getDisplayTraits() {
    const { stepData } = this.props;

    const {
      traits: {
        value: { display }
      }
    } = stepData;

    const scope = this.getScope();
    return display[scope];
  }

  getShowEditTraits() {
    const { isEdit, stepData } = this.props;

    const isRealTime =
      stepData.frequency && stepData.frequency.value.key === 'realtime';

    return isEdit && isRealTime;
  }

  setNonFirstLoad() {
    setTimeout(() => {
      this.setState(state => ({ ...state, nonFirstLoad: true }));
    }, 400);
  }

  handleTraitsUpdate(traits) {
    const {
      stepData: {
        traits: { value, setValue }
      }
    } = this.props;

    const scope = this.getScope();
    const newTraits = { ...value.display };
    newTraits[scope] = traits;

    setValue({
      ...value,
      display: newTraits
    });
    this.loadPreview(newTraits);
  }

  componentDidMount() {
    this.loadPreview();
    this.fetchTraits();
  }

  componentDidUpdate(nextProps) {
    const { nonFirstLoad } = this.state;
    const { stepData } = this.props;
    const nonEqual = !equal(nextProps.stepData, stepData);

    if (nonFirstLoad && nonEqual) {
      this.loadPreview();
    }
  }

  render() {
    const { slackMessage, isLoading } = this.state;
    const { analyticsTrack, showPreview, isError } = this.props;

    const displayTraits = this.getDisplayTraits();
    const scope = this.getScope();
    const showEditTraits = this.getShowEditTraits();

    return (
      <>
        {!showPreview || isError || isLoading ? (
          <SectionTitle css={{ padding: 32 }}>
            Almost there! Finish configuring your action.
          </SectionTitle>
        ) : (
          <div>
            <SectionTitle>Slack Preview</SectionTitle>
            <SectionContent>
              {slackMessage && slackMessage.message && (
                <SlackMessagePreview
                  analyticsTrack={analyticsTrack}
                  displayTraits={displayTraits}
                  isEdit={showEditTraits}
                  message={slackMessage.message}
                  onChangeTraits={traits => this.handleTraitsUpdate(traits)}
                  scope={scope}
                />
              )}
            </SectionContent>
          </div>
        )}
      </>
    );
  }
}
