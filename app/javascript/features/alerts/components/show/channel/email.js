import React from 'react';
import { useStateful, useArray } from 'react-hanger';
import CreatableSelect from 'react-select/lib/Creatable';

import { Section, SectionTitle, SectionContent } from 'features/alerts/components/show/step';
import styles from './email.scss';

const isEmailValid = email => email && email.match(/^\S+@\S+$/);
const isAddKey = key => ['Enter', 'Tab', ',', ';'].indexOf(key) !== -1;

export default ({ stepData, stepProgress }) => {
  const emails = stepData.value.emails || [];

  const inputEmail = useStateful('');

  const addEmail = newEmail => {
    if(isEmailValid(newEmail)) {
      const newEmails = [...emails, {
        value: newEmail,
        label: newEmail,
      }];

      setEmails(newEmails);
      inputEmail.setValue('');
    }
  };

  const setEmails = newEmails => {
    const newStepData = {
      ...stepData.value,
      key: 'email',
      emails: newEmails,
    };

    stepData.setValue(newStepData);
    stepProgress.setValue(Boolean(newEmails.length));
  };

  return (
    <Section>
      <SectionTitle>Enter the email addresses</SectionTitle>
      <SectionContent>
        <CreatableSelect
            components={{ DropdownIndicator: null }}
            isClearable
            isMulti
            menuIsOpen={false}
            onBlur={() => addEmail(inputEmail.value)}
            placeholder="Enter the email addressses separated by commas"
            value={emails}
            inputValue={inputEmail.value}
            onChange={setEmails}
            onInputChange={newEmail => inputEmail.setValue(newEmail)}
            onKeyDown={event => {
              if(isAddKey(event.key)) {
                event.preventDefault();
                addEmail(inputEmail.value);
              }
            }}
          />
      </SectionContent>
    </Section>
  );
};
