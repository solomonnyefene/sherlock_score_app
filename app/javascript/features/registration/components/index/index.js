import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';

import styles from './index.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import Select from 'components/select';
import Button from 'components/core/new_button';
import TextInput from 'components/core/text_input';
import Title from 'features/registration/components/shared/title';
import Label from 'features/registration/components/shared/label';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

const ROLE_OPTIONS = [
  { name: 'Select your role', key: '' },
  { name: 'None', key: 'None' },
  { name: 'CEO', key: 'CEO' },
  { name: 'Founder/CEO', key: 'Founder/CEO' },
  { name: 'Product', key: 'Product' },
  { name: 'Marketing', key: 'Marketing' },
  { name: 'Customer Success', key: 'Customer Success' },
  { name: 'Sales', key: 'Sales' },
  { name: 'Other', key: 'Other' },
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
  }

  onRoleChange = role => this.setState({ role });
  onCompanyChange = company => this.setState({ company });
  handleSubmit = () => this.props.onSubmit(this.state);

  renderForm = () => {
    const buttonClasses = classnames(styles.input, styles.button);
    const textInputClasses = classnames(styles.input, styles.textInput);

    return (
      <div className={styles.content}>
        <div className={styles.field}>
          <Label>Role</Label>
          <Select
            options={ROLE_OPTIONS}
            value={this.state.role}
            onChange={this.onRoleChange}
            containerClass={styles.input}
          />
        </div>
        <div className={styles.field}>
          <Label>Company name</Label>
          <TextInput
            className={textInputClasses}
            placeholder="Watson private eye"
            onChange={this.onCompanyChange}
          />
        </div>
        <div className={styles.field}>
          <Button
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
