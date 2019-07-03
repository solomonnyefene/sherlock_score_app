import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import find from 'lodash/find';
import noop from 'lodash/noop';
import ReactSelect from 'react-select';

import styles from './index.module.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import Loading from 'components/loading_dots';
import Button from 'components/core/new_button';
import Title from 'features/registration/components/shared/title';
import Label from 'features/registration/components/shared/label';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

class Timezone extends React.Component {
  static propTypes = {
    timezones: PropTypes.arrayOf(
      PropTypes.shape({
        label: PropTypes.string,
        value: PropTypes.string,
      })
    ).isRequired,
    loading: PropTypes.bool,
    onSubmit: PropTypes.func,
  };

  static defaultProps = {
    loading: false,
    onSubmit: noop,
  };

  constructor(props) {
    super(props);

    this.state = {
      timezone: find(props.timezones, { value: 'America/Los_Angeles' }),
    };
  };

  handleSubmit = () => (
    this.props.onSubmit({
      timezone: this.state.timezone.value,
    })
  );

  renderForm = () => {
    const {
      loading,
      timezones,
    } = this.props;

    const buttonClasses = classnames(styles.input, styles.button);
    const selectClasses = base => ({
      ...base,
      border: 'none',
      background: 'transparent',
    });

    return (
      <div className={styles.content}>
        <div className={styles.field}>
          <Label>Timezone *</Label>
          <ReactSelect
            options={timezones}
            value={this.state.timezone}
            className={styles.select}
            styles={{ control: selectClasses }}
            onChange={timezone => this.setState({ timezone })}
          />
        </div>
        <div className={styles.field}>
          <Button
            disabled={loading}
            className={buttonClasses}
            onClick={this.handleSubmit}
          >
            {loading ? <Loading small /> : 'Continue'}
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
          subtitle="This will help us make product updates at the right time."
        />
        { this.renderForm() }
      </SidePanelContainer>
    );
  };
}

export default Timezone;
