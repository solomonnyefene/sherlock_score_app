import React, { useState, useEffect, useCallback } from 'react';
import map from 'lodash/map';
import filter from 'lodash/filter';
import extend from 'lodash/extend';

import {
  SectionContent,
  SectionTitle
} from 'features/workflows/components/show/step';
import * as Triggers from 'features/workflows/components/show/trigger/index';
import { DISPLAY_TRAITS } from '../../../constants';
import Button from 'components/button_with_icon';
import TraitsPreviewEdit from './traits_preview_edit';
import traitsStore from '../../../../traits/stores/traits';
import WebhookPreview from './webhook_preview';
import { previewPath } from './../../../routes/helpers';
import to from 'util/to';
import api from 'api';

export default ({ isEdit, setIsError, stepData, showPreview, workflow }) => {
  const [state, setState] = useState({
    edit: false,
    jsonPreview: {},
    isLoading: false
  });

  const getPayloadTrigger = trigger => {
    const base = {
      filter_type: trigger.key,
      score_id: trigger.scoreProfile.value
    };

    return {
      ...base,
      ...Triggers[trigger.key].mapToRequest(trigger)
    };
  };

  const getPayload = newTraits => {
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

    const scope = getScope();
    const display_traits = display[scope] ? map(display[scope], 'value') : null;

    return {
      alert: {
        ...workflow,
        display_traits,
        frequency,
        name: 'Preview Workflow',
        ...getPayloadTrigger(stepData.trigger.value)
      },
      target: {
        connection_authorization_id,
        detail: {
          channel_id: slack_channel_id
        },
        name: channel
      }
    };
  };

  const fetchPreview = newTraits => {
    try {
      const payload = getPayload(newTraits);
      return api.post(previewPath(), payload);
    } catch (error) {
      return new Promise(() => {
        throw new Error(error.message);
      });
    }
  };

  const loadPreview = async newTraits => {
    if (showPreview) {
      setIsError(false);
      setState(state => ({ ...state, isLoading: true }));

      const [data = {}, err] = await to(fetchPreview(newTraits));
      const hasError = !!err || (data.status && data.status === 400);
      if (hasError) {
        setIsError(true);
        return;
      }

      setIsError(false);
      setState(state => ({
        ...state,
        jsonPreview: { ...data.message },
        isLoading: false
      }));
    }
  };

  const _loadPreview = useCallback(loadPreview, [showPreview]);

  useEffect(() => {
    _loadPreview();
  }, [_loadPreview]);

  const getScope = () => {
    const { scope } = workflow;
    const { trigger } = stepData;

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
  };

  const getCustomTraits = () => {
    const {
      traits: { items = [] }
    } = traitsStore;

    const scope = getScope();
    const scoppedTraits = filter(items, { scope });

    return map(scoppedTraits, trait => ({
      value: `${scope}_trait_${trait.id}`,
      label: trait.name
    }));
  };

  const getDefaultTraits = () => {
    const scope = getScope();
    return DISPLAY_TRAITS[scope];
  };

  const getTraits = () => {
    return [...getDefaultTraits(), ...getCustomTraits()];
  };

  const traits = getTraits();

  const displayTraits = () => {
    const {
      traits: {
        value: { display }
      }
    } = stepData;

    const scope = getScope();
    return display[scope];
  };

  const onChangeTraits = traits => {
    const {
      traits: { value, setValue }
    } = stepData;

    const scope = getScope();
    const newTraits = extend({}, value.display);
    newTraits[scope] = traits;

    setValue({
      ...value,
      display: newTraits
    });
    loadPreview(newTraits);
  };

  const handleButtonClick = () => {
    setState(prev => ({ ...prev, edit: !prev.edit }));
  };

  return (
    <>
      {!showPreview ? (
        <SectionTitle css={{ padding: '32px' }}>
          Almost there! Finish configuring your workflow.
        </SectionTitle>
      ) : (
        <div>
          {state.edit ? (
            <>
              <SectionTitle>
                Webhook payload will include data from these traits:
              </SectionTitle>
              <SectionContent>
                <TraitsPreviewEdit
                  edit={false}
                  traits={traits}
                  displayTraits={displayTraits()}
                  onChangeTraits={onChangeTraits}
                />
              </SectionContent>
            </>
          ) : (
            <>
              <SectionTitle>Webhook payload preview:</SectionTitle>
              <SectionContent>
                <WebhookPreview content={state.jsonPreview} />
              </SectionContent>
            </>
          )}
          {isEdit && (
            <EditButton
              varienty={state.edit ? 'primary' : 'grey'}
              onClick={handleButtonClick}
            >
              {`${state.edit ? 'Save' : 'Edit'} fields`}
            </EditButton>
          )}
        </div>
      )}
    </>
  );
};

const EditButton = props => (
  <Button
    css={{
      fontSize: '12px',
      padding: '5px 10px',
      minWidth: 'initial',
      minHeight: 'initial'
    }}
    {...props}
  />
);
