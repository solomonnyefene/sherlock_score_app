import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';
import ReactSelect from 'react-select';

import styles from './index.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import Button from 'components/core/new_button';
import Title from 'features/registration/components/shared/title';
import Label from 'features/registration/components/shared/label';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

class Timezone extends React.Component {
  static propTypes = {
    onSubmit: PropTypes.func,
  };

  static defaultProps = {
    onSubmit: noop,
  };

  constructor(props) {
    super(props);

    this.state = {
      timezone: 'America/Los_Angeles',
    };
  }

  onTimezoneChange = timezone => this.setState({ timezone });
  handleSubmit = () => this.props.onSubmit(this.state);

  renderForm = () => {
    const { timezones } = this.props;

    const buttonClasses = classnames(styles.input, styles.button);
    const selectClasses = base => ({
      ...base,
      border: 'none',
      background: 'transparent',
    });

    return (
      <div className={styles.content}>
        <div className={styles.field}>
          <Label>Timezone</Label>
          <ReactSelect
            options={timezones}
            value={this.state.timezone}
            onChange={this.onTimezoneChange}
            className={styles.select}
            styles={{ control: selectClasses }}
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
          title="What time zone are you in?"
          subtitle="this will help us make product updates at the right time."
        />
        { this.renderForm() }
      </SidePanelContainer>
    );
  };
}

export default Timezone;
