import React from 'react';

import styles from './index.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import Select from 'components/km_select';
import Title from 'features/registration/components/shared/title';
import Label from 'features/registration/components/shared/label';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

const ROLE_OPTIONS = [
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
  constructor(props) {
    super(props);

    this.state = {
      role: '',
    };
  }

  onRoleChange = role => this.setState({ role });

  renderForm = () => {
    return (
      <div className={styles.content}>
        <div className={styles.field}>
          <Label>Role</Label>
          <Select
            options={ROLE_OPTIONS}
            value={this.state.role}
            defaultLabel="Select your role"
            onChange={role => this.onRoleChange(role.key)}
          />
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
