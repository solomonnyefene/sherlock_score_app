import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';
import ReactSelect from 'react-select';

import WadeWarren from '../../../../../assets/images/wade_warren.png';
import SherlockLogo from '../../../../../assets/images/sherlock_horizontal.png';
import styles from './index.module.scss';
import Button from 'components/core/new_button';
import TextInput from 'components/core/text_input';
import Progress from 'features/registration/components/shared/progress';
import Testimonial from 'features/registration/components/shared/testimonial';
import ResponsiveLogo from 'features/registration/components/shared/responsive_logo';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

const ROLE_OPTIONS = [
  { label: 'None', value: 'None' },
  { label: 'CEO', value: 'CEO' },
  { label: 'Founder/CEO', value: 'Founder/CEO' },
  { label: 'Product', value: 'Product' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Customer Success', value: 'Customer Success' },
  { label: 'Sales', value: 'Sales' },
  { label: 'Other', value: 'Other' }
];

class Index extends React.Component {
  static propTypes = {
    userName: PropTypes.string,
    onSubmit: PropTypes.func
  };

  static defaultProps = {
    userName: '',
    onSubmit: noop
  };

  constructor(props) {
    super(props);

    this.state = {
      role: '',
      company: ''
    };
  }

  handleSubmit = () => {
    const { role, company } = this.state;

    return this.props.onSubmit({
      company,
      role: role.value
    });
  };

  renderTestimonial = () => (
    <Testimonial
      author="Wade Warren"
      company="CEO @Resource.io"
      image={WadeWarren}
      quote={
        <span>
          Sherlock helps us <b>prioritize</b> the right accounts, <b>build </b>
          the most important features and <b>engage</b> customers struggling to
          adopt.
        </span>
      }
    />
  );

  renderForm = () => {
    const { role, company } = this.state;
    const { userName } = this.props;

    const filledForm = role && company;

    const buttonClasses = classnames(styles.input, styles.button);
    const textInputClasses = classnames(styles.input, styles.textInput);
    const selectClasses = base => ({
      ...base,
      border: 'none',
      background: 'transparent'
    });

    return (
      <div className={styles.formContainer}>
        <div className={styles.formTitle}>
          <h3>{`Excellent, ${userName}!`}</h3>
          <h1>
            Tell us a little more
            <br />
            for tailored support
          </h1>
        </div>
        <div className={styles.field}>
          <ReactSelect
            options={ROLE_OPTIONS}
            value={this.state.role}
            placeholder="What's your role?"
            className={styles.select}
            styles={{ control: selectClasses }}
            onChange={role => this.setState({ role })}
          />
        </div>
        <div className={styles.field}>
          <TextInput
            className={textInputClasses}
            placeholder="What company are you with?"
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
        <Progress currentStep={2} stepsLength={5} />
      </div>
    );
  };

  render() {
    return (
      <SidePanelContainer rightPanelContent={this.renderTestimonial()}>
        <ResponsiveLogo image={SherlockLogo} />
        <div className={styles.topMarketingText}>
          <h1>Try free for 17 days</h1>
          <h3>No credit card required</h3>
        </div>
        {this.renderForm()}
        <div className={styles.bottomMarketingText}>
          <h3>No credit card required</h3>
          <h1>Try Sherlock free for 17 days</h1>
        </div>
      </SidePanelContainer>
    );
  }
}

export default Index;
