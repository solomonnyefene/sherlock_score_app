import React from 'react';
import * as Triggers from 'features/workflows/components/show/trigger/index';
import to from 'util/to';
import map from 'lodash/map';
import every from 'lodash/every';
import filter from 'lodash/filter';
import extend from 'lodash/extend';

import {
  SectionTitle,
  SectionContent
} from 'features/workflows/components/show/step';
import SlackMessagePreview from './slack_preview';
import { DISPLAY_TRAITS } from '../../../constants';
import traitsStore from '../../../../traits/stores/traits';
import { previewPath } from './../../../routes/helpers';
import equal from 'deep-equal';
import api from 'api';

export default class SlackPreview extends React.Component {
  state = {
    slackMessage: {},
    nonFirstLoad: undefined,
    isLoading: false
  };

  getScope() {
    const {
      workflow: { scope },
      stepData: { trigger }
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
          key: channel,
          slackChannel: { value: slack_channel_id },
          connectionAuthorizationId: connection_authorization_id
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
          name: workflowTitle.value || 'Preview Workflow',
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

  getCustomTraits() {
    const {
      traits: { items = [] }
    } = traitsStore;

    const scope = this.getScope();
    const scoppedTraits = filter(items, { scope });

    return map(scoppedTraits, trait => ({
      value: `${scope}_trait_${trait.id}`,
      label: trait.name
    }));
  }

  getDefaultTraits() {
    const scope = this.getScope();
    return DISPLAY_TRAITS[scope];
  }

  getTraits() {
    return [...this.getDefaultTraits(), ...this.getCustomTraits()];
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
    const newTraits = extend({}, value.display);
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

    const showEditTraits = this.getShowEditTraits();
    const traits = this.getTraits();
    const displayTraits = this.getDisplayTraits();

    return (
      <>
        {!showPreview || isError || isLoading ? (
          <SectionTitle css={{ padding: '32px' }}>
            Almost there! Finish configuring your workflow.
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
                  traits={traits}
                />
              )}
            </SectionContent>
          </div>
        )}
      </>
    );
  }
}
