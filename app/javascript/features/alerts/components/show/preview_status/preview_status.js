import React from "react";
import * as Triggers from "features/alerts/components/show/trigger/index";
import to from "util/to";
import map from 'lodash/map';
import size from "lodash/size";
import every from "lodash/every";
import filter from 'lodash/filter';
import extend from 'lodash/extend';

import {
  StepBox,
  StepBoxHeader,
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import styles from "./preview_status.module.scss";
import { Badge, BADGE_TYPES } from "components/page_title";
import SlackMessagePreview from "./slack_preview";
import { DISPLAY_TRAITS } from "../../../constants";
import traitsStore from "../../../../traits/stores/traits";
import { alertsPreviewPath } from "./../../../routes/helpers";
import { post } from "util/request_helpers";
import equal from "deep-equal";

const renderBadge = (alert, isLive) => {
  const type =
    size(alert) > 0 ? (isLive.value ? "active" : "inactive") : "inverted";

  const text = size(alert) > 0 ? (isLive.value ? "Live" : "Paused") : "Draft";

  return (
    <Badge text={text} type={BADGE_TYPES[type]} style={{ marginLeft: 10 }} />
  );
};

export default class PreviewStatus extends React.Component {
  state = {
    slackMessage: {},
    isError: false,
    nonFirstLoad: undefined
  };

  getScope() {
    const {
      alert: {
        scope,
      },
      stepData: {
        trigger,
      },
    } = this.props;

    return (trigger
      && trigger.value
      && trigger.value.key
      && trigger.value[trigger.value.key]
      && trigger.value[trigger.value.key].scope
      && trigger.value[trigger.value.key].scope.value)
      || (scope || 'user');
  }

  getPayloadTrigger(trigger) {
    const base = {
      score_id: trigger.scoreProfile.value,
      type: trigger.key
    };

    return {
      ...base,
      ...Triggers[trigger.key].mapToRequest(trigger)
    };
  }

  getPayload(newTraits) {
    const { alert = {}, stepData, alertTitle = {} } = this.props;
    const { nonFirstLoad } = this.state;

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
        value: {
          display,
        },
      },
    } = stepData;

    if (newTraits) {
      display = newTraits;
    }

    const scope = this.getScope();
    const display_traits = display[scope] ? map(display[scope], 'value') : null;

    const prePayload = {
      ...alert,
      name: alertTitle.value || "preview alert",
      channel,
      frequency,
      display_traits,
      slack_channel_id,
      connection_authorization_id,
      ...this.getPayloadTrigger(stepData.trigger.value)
    };

    return prePayload;
  }

  hasPreview() {
    const { stepProgress, stepData } = this.props;

    return (
      every(stepProgress, { value: true }) &&
      every(stepData, step => Boolean(step && step.value && step.value.key))
    );
  }

  fetchPreview(newTraits) {
    try {
      const payload = this.getPayload(newTraits);
      return post(alertsPreviewPath(), payload);
    } catch (error) {
      return new Promise(() => {
        throw new Error(error.message);
      });
    }
  }

  async loadPreview(newTraits) {
    const showPreview = this.hasPreview();
    this.setNonFirstLoad();

    if (showPreview) {
      this.setState(state => ({
        ...state,
        isError: false
      }));
      const [slackMessage = {}, err] = await to(this.fetchPreview(newTraits));
      const hasError =
        !!err || (slackMessage.status && slackMessage.status === 400);
      if (hasError) {
        this.setState(state => ({
          ...state,
          isError: true
        }));
        return;
      }
      this.setState(state => ({
        ...state,
        isError: false,
        slackMessage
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
      traits: {
        items = [],
      },
    } = traitsStore;

    const scope = this.getScope();
    const scoppedTraits = filter(items, { scope });

    return map(scoppedTraits, trait => ({
      value: `${scope}_trait_${trait.id}`,
      label: trait.name,
    }));
  }

  getDefaultTraits() {
    const scope = this.getScope();
    return DISPLAY_TRAITS[scope];
  }

  getTraits() {
    return [
      ...this.getDefaultTraits(),
      ...this.getCustomTraits(),
    ];
  }

  getDisplayTraits() {
    const {
      stepData,
    } = this.props;

    const {
      traits: {
        value: {
          display,
        },
      },
    } = stepData;

    const scope = this.getScope();
    return display[scope];
  }

  getShowEditTraits() {
    const {
      isEdit,
      stepData,
    } = this.props;

    const isRealTime = stepData.frequency && stepData.frequency.value.key === 'realtime';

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
        traits: {
          value,
          setValue,
        },
      },
    } = this.props;

    const scope = this.getScope();
    const newTraits = extend({}, value.display);
    newTraits[scope] = traits;

    setValue({
      ...value,
      display: newTraits,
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
    const { slackMessage, isError } = this.state;
    const { alert, isLive, SaveButton, analyticsTrack } = this.props;

    const showPreview = this.hasPreview();
    const showEditTraits = this.getShowEditTraits();
    const traits = this.getTraits();
    const displayTraits = this.getDisplayTraits();

    return (
      <StepBox>
        <StepBoxHeader title="Preview & Status" number={4} done={showPreview} />
          <Section>
            {!showPreview || isError ? (
              <SectionTitle>
                Almost there! Finish configuring your alert.
              </SectionTitle>
            ) : (
              <div className={styles.sections}>
                <div>
                  <SectionTitle>Slack Preview</SectionTitle>
                  <SectionContent>
                    {slackMessage && slackMessage.message && (
                      <SlackMessagePreview
                        message={slackMessage.message}
                        isEdit={showEditTraits}
                        traits={traits}
                        displayTraits={displayTraits}
                        onChangeTraits={traits => this.handleTraitsUpdate(traits)}
                        analyticsTrack={analyticsTrack}
                      />
                    )}
                  </SectionContent>
                </div>
                <div>
                  <SectionTitle>Status</SectionTitle>
                  <SectionContent>
                    <small>
                      <strong>This alert is currently</strong>
                      {renderBadge(alert, isLive)}
                    </small>
                    <p className={styles.text}>
                      When you save it, the alert will be updated to reflect
                      your changes.
                    </p>

                    <SaveButton />
                  </SectionContent>
                </div>
              </div>
            )}
          </Section>
      </StepBox>
    );
  }
}
