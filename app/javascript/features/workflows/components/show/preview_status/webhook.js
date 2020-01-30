import React, { useState, useEffect } from 'react';
import map from 'lodash/map';
import filter from 'lodash/filter';
import extend from 'lodash/extend';

import {
  SectionContent,
  SectionTitle
} from 'features/workflows/components/show/step';
import { DISPLAY_TRAITS } from '../../../constants';
import Button from 'components/button_with_icon';
import TraitsPreviewEdit from './traits_preview_edit';
import traitsStore from '../../../../traits/stores/traits';
import WebhookPreview from './webhook_preview';

export default ({ setIsError, workflow, stepData, showPreview }) => {
  const [state, setState] = useState({
    edit: false
  });

  useEffect(() => {
    setIsError(false);
  }, [setIsError]);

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
                <WebhookPreview content={displayTraits()} />
              </SectionContent>
            </>
          )}
          <EditButton
            varienty={state.edit ? 'primary' : 'grey'}
            onClick={handleButtonClick}
          >
            {`${state.edit ? 'Save' : 'Edit'} fields`}
          </EditButton>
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
