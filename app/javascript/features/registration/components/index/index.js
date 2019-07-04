import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';
import ReactSelect from 'react-select';

import styles from './index.module.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import Button from 'components/core/new_button';
import TextInput from 'components/core/text_input';
import Title from 'features/registration/components/shared/title';
import Label from 'features/registration/components/shared/label';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

const ROLE_OPTIONS = [
  { label: 'None', value: 'None' },
  { label: 'CEO', value: 'CEO' },
  { label: 'Founder/CEO', value: 'Founder/CEO' },
  { label: 'Product', value: 'Product' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Customer Success', value: 'Customer Success' },
  { label: 'Sales', value: 'Sales' },
  { label: 'Other', value: 'Other' },
];

class Index extends React.Component {
  static propTypes = {
    onSubmit: PropTypes.func,
  };

  static defaultProps = {
    onSubmit: noop,
  };

  constructor(props) {
    super(props);

    this.state = {
      role: '',
      company: '',
    };
  };

  handleSubmit = () => {
    const { role, company } = this.state;

    return this.props.onSubmit({
      company,
      role: role.value,
    })
  };

  renderForm = () => {
    const { role, company } = this.state;
    const filledForm = role && company;

    const buttonClasses = classnames(styles.input, styles.button);
    const textInputClasses = classnames(styles.input, styles.textInput);
    const selectClasses = base => ({
      ...base,
      border: 'none',
      background: 'transparent',
    });

    return (
      <div className={styles.content}>
        <div className={styles.field}>
          <Label>Role *</Label>
          <ReactSelect
            options={ROLE_OPTIONS}
            value={this.state.role}
            placeholder="Select your role"
            className={styles.select}
            styles={{ control: selectClasses }}
            onChange={role => this.setState({ role })}
          />
        </div>
        <div className={styles.field}>
          <Label>Company name *</Label>
          <TextInput
            className={textInputClasses}
            placeholder="Watson private eye"
            onChange={company => this.setState({ company })}
          />
        </div>
        <div className={styles.field}>
          <Button
            disabled={!filledForm}
            className={buttonClasses}
            onClick={this.handleSubmit}
          >
            Continue
          </Button>
        </div>
      </div>
    );
  };

  render() {
    return (
      <SidePanelContainer img={plaid}>
        <Title
          title="We're so happy to have you!"
          subtitle="To help us support you, please tell us a little about yourself."
        />
        { this.renderForm() }
      </SidePanelContainer>
    );
  };
}

export default Index;
