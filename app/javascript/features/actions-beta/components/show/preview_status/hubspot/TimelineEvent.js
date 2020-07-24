import React, { useEffect } from 'react';
import logo from '../../../../../../../assets/images/yellowbug.png';
import Icon from 'components/core/icon';
import { SectionTitle } from 'features/actions-beta/components/show/step';
import TraitsPreviewEdit from '../traits_preview_edit';
import to from 'util/to'
import map from 'lodash/map'
import * as Triggers from 'features/actions-beta/components/show/trigger';
import Button from 'components/button_with_icon';
import api from 'api';
import equal from 'deep-equal';
import { previewPath } from '../../../../routes/helpers';

export default class TimelineEvent extends React.Component {
  state = {
    edit: false,
    isLoading: false,
    nonFirstLoad: undefined,
    formatted: {},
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

  getScope() {
    const {
      action: { scope },
      stepData: { trigger },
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

  getDisplayTraits() {
    const { stepData } = this.props;

    const {
      traits: {
        value: { display },
      },
    } = stepData;

    const scope = this.getScope();
    return display[scope];
  }

  handleTraitsUpdate(traits) {
    const {
      stepData: {
        traits: { value, setValue },
      },
    } = this.props;

    const scope = this.getScope();
    const newTraits = { ...value.display };
    newTraits[scope] = traits;

    setValue({
      ...value,
      display: newTraits,
    });
    this.loadPreview(newTraits);
  }

  getPayloadTrigger(trigger) {
    const base = {
      filter_type: trigger.key,
      score_id: trigger.scoreProfile.value,
    };

    return {
      ...base,
      ...Triggers[trigger.key].mapToRequest(trigger),
    };
  }

  setNonFirstLoad() {
    setTimeout(() => {
      this.setState((state) => ({ ...state, nonFirstLoad: true }));
    }, 400);
  }


  getPayload(newTraits) {
    const { action = {}, stepData, actionTitle = {} } = this.props;

    let {
      action: {
        value: { key: frequency },
      },
      channel: {
        value: {
          connectionAuthorizationId: connection_authorization_id,
          key: channel
        },
      },
      traits: {
        value: { display },
      },
    } = stepData;

    if (newTraits) {
      display = newTraits;
    }

    const scope = this.getScope();
    const display_traits = display[scope] ? map(display[scope], 'value') : null;

    return {
      workflow: {
        alert: {
          ...action,
          display_traits,
          name: actionTitle.value || 'Preview Action',
          ...this.getPayloadTrigger(stepData.trigger.value),
          frequency: 'realtime', // HubSpot Timeline Events only support realtime
        },
        target: {
          connection_authorization_id,
          detail: {
            key: 'timeline_event',
          },
          name: channel
        },
      },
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
      this.setState((state) => ({ ...state, isLoading: true }));

      const [formatted = {}, err] = await to(this.fetchPreview(newTraits));
      const hasError =
        !!err || (formatted.status && formatted.status === 400);

      this.setState({ isLoading: false })

      if (hasError) {
        setIsError(true);
        return;
      }

      setIsError(false);
      this.setState((state) => ({
        ...state,
        formatted,
        isLoading: false,
      }));
    }
  }

  getShowEditTraits() {
    const { isEdit, stepData } = this.props;

    const isRealTime =
      stepData.action && stepData.action.value.key === 'realtime';

    return isEdit && isRealTime;
  }

  handleButtonClick = () => {
    const { edit } = this.state;

    this.setState({ edit: !edit });
  };

  renderEditButton = () => {
    const { edit } = this.state;

    return this.props.isEdit ? (
      <Button
        style={{
          marginTop: '12px',
          fontSize: '12px',
          padding: '10px',
          minWidth: 'initial',
          minHeight: 'initial'
        }}
        variant={edit ? 'primary' : 'grey'}
        onClick={this.handleButtonClick}
      >
        {`${edit ? 'Save' : 'Edit'} fields`}
      </Button>
    ) : null;
  };



  render() {
    const {
      isError,
      showPreview
    } = this.props
    const { formatted, isLoading, edit } = this.state

    const displayTraits = this.getDisplayTraits()
    const scope = this.getScope()

    return (
      <>
        { !showPreview || isError || isLoading ? (
          <SectionTitle css={{ padding: 32 }}>
            Almost there! Finish configuring your action.
          </SectionTitle>
        ) : (
          <div>
            <SectionTitle>Hubspot Timeline Event Preview</SectionTitle>
            { formatted && formatted.message && (
              <Container>
              <div css={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '8px'
              }}>
                <div css={{
                  display: 'flex',
                  flexDirection: 'row'
                }}>
                  <img src={logo} width="20" css={{ paddingRight: '5px' }} />
                  <strong css={{ fontWeight: 600 }}>Sherlock</strong>
                </div>
                <small css={{ color: '#516f90' }}>Jun 28, 2020 at 10:06 PM PDT</small>
              </div>
              <Content>
                <div
                  css={{
                    borderBottom: '2px solid #dcdcdc',
                    marginBottom: 16,
                    paddingBottom: 16,
                  }}
                >
                  <p><a target="_blank" href={formatted.message.userLink || formatted.message.accountLink}>{ formatted.message.userName || formatted.message.accountName }</a> triggered Sherlock Action: { formatted.message.actionName }</p>
                </div>
                <div>
                  <div css={{ marginBottom: 16 }}>
                    <Icon icon={Icon.CHEVRON_DOWN} size={1} css={{ marginRight: 16, fontWeight: 300 }} />
                    Details
                  </div>
                  {edit ? (
                    <TraitsPreviewEdit
                      displayTraits={displayTraits}
                      onChangeTraits={(traits) => this.handleTraitsUpdate(traits)}
                      scope={scope} />
                  ) : (
                    <ul css={{ paddingLeft: 30}}>
                      { map(formatted.message.extraData.traits, (v, k) => (
                        <li css={{ marginBottom: 16 }}><strong>{k}: </strong> {v}</li>
                      )) }
                    </ul>
                  )}
                  {this.renderEditButton()}
                </div>
              </Content>
            </Container>
            ) }
          </div>
        )}
      </>
    )
  }
}

const Container = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: 32,
      width: '100%',
      boxSizing: 'border-box',
    }}
    {...props}
  />
);

const Content = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      paddingLeft: '21px',
      paddingTop: '8px',
      fontFamily: 'Avenir Next W02,Helvetica,Arial,sans-serif;'
    }}
    {...props}
  />
);

const Row = (props) => (
  <div
    css={{
      display: 'grid',
      gridTemplateColumns: '150px 150px',
      gridColumnGap: 20,
    }}
    {...props}
  />
);
