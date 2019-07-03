import React from 'react';
import isString from 'lodash/isString';
import isNumber from 'lodash/isNumber';
import PropTypes from 'prop-types';

import TooltipButton from 'components/core/tooltip_button';
import styles from './truncated_text.module.scss';

export default class TruncatedText extends React.Component {
  static propTypes = {
    value: PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.number,
      PropTypes.node
    ]).isRequired
  };
  
  state = {
    overflow: false
  };

  componentDidMount () {
    this.checkOverflow();
  }

  componentWillReceiveProps () {
    this.setState({ overflow: false });
  }

  componentDidUpdate () {
    this.checkOverflow();
  }

  checkOverflow () {
    const element = this.textContainer;

    if(!element) {
      return;
    }

    const overflow = element.clientWidth < element.scrollWidth;
    if (overflow !== this.state.overflow) {
      this.setState({ overflow });
    }
  }

  setTextContainer = (textContainer) => {
    this.textContainer = textContainer;
  }

  render () {
    const { value, href, aProps } = this.props;
    const { overflow } = this.state;

    if(!isString(value) && !isNumber(value)) {
      return value;
    }

    const hrefProps = {};
    if(href) {
      hrefProps.href = href;
    }

    return (
      <div className={styles.tooltipContainer} {...hrefProps}>
        { overflow && (
            <TooltipButton
              size="minimal"
              theme="transparent"
              title={value}
              additionalClassNames={styles.tooltipBtn}
              element="a"
              target="_blank"
              {...hrefProps}
            />
          )
        }
        <div
          className={styles.text}
          ref={ ref => this.setTextContainer(ref) }
        >
          {value}
        </div>
      </div>
    );
  }
}
