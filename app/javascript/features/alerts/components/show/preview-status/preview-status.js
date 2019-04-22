import React from "react";
import size from "lodash/size";
import every from "lodash/every";

import {
  StepBox,
  StepBoxHeader,
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import styles from "./preview-status.scss";
import { Badge, BADGE_TYPES } from "components/page_title";
import Button from "components/button_with_icon";
import SlackMessagePreview from "./slack-preview";
import { alertsPreviewPath } from "./../../../routes/helpers";
import { post } from "util/request_helpers";
import equal from "deep-equal";

const renderBadge = alert => {
  const type =
    size(alert) > 0 ? (alert.live ? "active" : "inactive") : "inverted";

  const text = size(alert) > 0 ? (alert.live ? "Live" : "Paused") : "Draft";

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
    debugger;
    if (trigger.key === "custom") {
      const {
        key,
        custom: {
          scope: { value: scope },
          user: {
            operands,
            type: { value: type }
          }
        }
      } = trigger;
      // TODO: need more information
      const score_id = 0

      return {
        type: key,
        scope,
        score_id,
        custom_filter: {
          operands,
          type
        }
      };
    }

    if (trigger.key === "segment") {
      const {
        key,
        segment: { scope, score_id, id: segment_id } = {}
      } = trigger;

      return {
        type: key,
        scope,
        score_id,
        segment_id
      };
    }
  }

  getPayload() {
    const { alert, stepData } = this.props;
    const { nonFirstLoad } = this.state;

    if (!nonFirstLoad || size(alert) > 0) {
      return alert;
    }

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
      name: "preview alert",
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
    const payload = this.getPayload();
    return post(alertsPreviewPath(), payload);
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
      const slackMessage = await this.fetchPreview();
      if (slackMessage.status && slackMessage.status === 400) {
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
    const { alert, onSave } = this.props;
    const { slackMessage } = this.state;
    const showPreview = this.hasPreview();

    return (
      <StepBox>
        <StepBoxHeader title="Preview & Status" number={4} done={showPreview} />
        <Section>
          {!showPreview ? (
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
                    {renderBadge(alert)}
                  </small>
                  <p className={styles.text}>
                    When you save it, the alert will be updated to reflect your
                    changes.
                  </p>
                  <Button
                    key="save"
                    children={"Save and exit"}
                    varienty="primary"
                    onClick={() => onSave()}
                  />
                </SectionContent>
              </div>
            </div>
          )}
        </Section>
      </StepBox>
    );
  }
}
