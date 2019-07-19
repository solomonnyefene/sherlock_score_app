import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import find from 'lodash/find';
import noop from 'lodash/noop';
import ReactSelect from 'react-select';

import WadeWarren from '../../../../../assets/images/wade_warren.png';
import SherlockLogo from '../../../../../assets/images/sherlock_horizontal.png';
import styles from './index.module.scss';
import Loading from 'components/loading_dots';
import Button from 'components/core/new_button';
import DataModal from 'features/registration/components/index/data_modal';
import Progress from 'features/registration/components/shared/progress';
import Testimonial from 'features/registration/components/shared/testimonial';
import ResponsiveLogo from 'features/registration/components/shared/responsive_logo';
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
    userName: PropTypes.string,
  };

  static defaultProps = {
    loading: false,
    onSubmit: noop,
    userName: '',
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

  renderTestimonial = () => (
    <Testimonial
      author="Wade Warren"
      company="CEO @Resource.io"
      image={WadeWarren}
      quote={(
        <span>
          Sherlock helps us <b>prioritize</b> the right accounts, <b>build </b>
          the most important features and <b>engage</b> customers struggling to adopt.
        </span>
      )}
    />
  );

  renderForm = () => {
    const {
      loading,
      timezones,
      userName,
    } = this.props;

    const buttonClasses = classnames(styles.input, styles.button);
    const selectClasses = base => ({
      ...base,
      border: 'none',
      background: 'transparent',
    });

    return (
      <div className={styles.formContainer}>
        <div className={styles.formTitle}>
          <h3>{`Excellent, ${userName}!`}</h3>
          <h1>Tell us a little more<br />for tailored support</h1>
        </div>
        <div className={styles.field}>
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
        <Progress
          currentStep={3}
          stepsLength={6}
        />
      </div>
    );
  };

  render() {
    const {
      openDataModal,
    } = this.props;

    return (
      <SidePanelContainer
        overlay={openDataModal}
        rightPanelContent={this.renderTestimonial()}
      >
        <ResponsiveLogo image={SherlockLogo} />
        <div className={styles.topMarketingText}>
          <h1>Try free for 17 days</h1>
          <h3>No credit card required</h3>
        </div>
        { this.renderForm() }
        <div className={styles.bottomMarketingText}>
          <h3>No credit card required</h3>
          <h1>Try Sherlock free for 17 days</h1>
        </div>
        <DataModal open={openDataModal} />
      </SidePanelContainer>
    );
  };
}

export default Timezone;
