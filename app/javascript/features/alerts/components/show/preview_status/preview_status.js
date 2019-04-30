import React from "react";
import size from "lodash/size";
import every from "lodash/every";
import * as Triggers from "features/alerts/components/show/trigger/index";
import to from "util/to";

import {
  StepBox,
  StepBoxHeader,
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import styles from "./preview_status.scss";
import { Badge, BADGE_TYPES } from "components/page_title";
import SlackMessagePreview from "./slack_preview";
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
    isLoading: false,
    nonFirstLoad: undefined
  };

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

  getPayload() {
    const { alert = {}, stepData, alertTitle = {} } = this.props;
    const { nonFirstLoad } = this.state;

    const {
      channel: {
        value: {
          key: channel,
          slackChannel: { value: slack_channel_id },
          connectionAuthorizationId: connection_authorization_id
        }
      },
      frequency: {
        value: { key: frequency }
      }
    } = stepData;

    const prePayload = {
      ...alert,
      name: alertTitle.value || "preview alert",
      channel,
      frequency,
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

  fetchPreview() {
    try {
      const payload = this.getPayload();
      return post(alertsPreviewPath(), payload);
    } catch (error) {
      return new Promise(() => {
        throw new Error(error.message);
      });
    }
  }

  async loadPreview() {
    const showPreview = this.hasPreview();
    this.setNonFirstLoad();

    if (showPreview) {
      this.setState(state => ({
        ...state,
        isLoading: true,
        isError: false
      }));
      const [slackMessage = {}, err] = await to(this.fetchPreview());
      const hasError =
        !!err || (slackMessage.status && slackMessage.status === 400);
      if (hasError) {
        this.setState(state => ({
          ...state,
          isLoading: false,
          isError: true
        }));
        return;
      }
      this.setState(state => ({
        ...state,
        isError: false,
        isLoading: false,
        slackMessage
      }));
    }
  }

  setNonFirstLoad() {
    setTimeout(() => {
      this.setState(state => ({ ...state, nonFirstLoad: true }));
    }, 400);
  }

  componentDidMount() {
    this.loadPreview();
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
    const { alert, isLive, SaveButton } = this.props;
    const { slackMessage, isLoading, isError } = this.state;
    const showPreview = this.hasPreview();

    return (
      <StepBox>
        <StepBoxHeader title="Preview & Status" number={4} done={showPreview} />
        {isLoading ? (
          "Loading..."
        ) : (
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
                      <SlackMessagePreview message={slackMessage.message} />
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
        )}
      </StepBox>
    );
  }
}
