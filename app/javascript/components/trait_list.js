import React from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import some from 'lodash/some';
import startsWith from 'lodash/startsWith';

import TruncatedText from './truncated_text';
import styles from './trait_list.module.scss';

export default class TraitList extends React.Component {
  static propTypes = {
    traits: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string.isRequired,
        value: PropTypes.oneOfType([
          PropTypes.string,
          PropTypes.number,
          PropTypes.node,
        ]).isRequired,
        visible: PropTypes.bool,
      })
    ).isRequired,
    className: PropTypes.string,
  };

  static defaultProps = {
    className: null,
  };

  state = {
    showMore: false,
  };

  toggleShowMore() {
    this.setState({ showMore: !this.state.showMore });
  }

  getHref(value) {
    return startsWith(value, 'https://') || startsWith(value, 'http://')
      ? value
      : null;
  }
  formatValue(trait) {
    console.log('THIS IS TRAIT', trait);
    if (trait.data_type == 'percentage') {
      return (parseFloat(trait.value) * 100).toFixed(1) + '%';
    } else {
      return trait.value;
    }
  }
  render() {
    const { traits, className } = this.props;
    const { showMore } = this.state;
    let showMoreText;

    if (some(traits, (trait) => !trait.visible)) {
      showMoreText = this.state.showMore
        ? 'Show less traits'
        : 'Show more traits';
    }

    const visibleTraits = showMore
      ? traits
      : traits.filter((trait) => trait.visible);

    return (
      <div className={styles.traitsContainer}>
        <h5>Traits</h5>
        <div className={classNames(styles.traits, className)}>
          {visibleTraits.map((trait) => (
            <div
              className={classNames(styles.trait, trait.className)}
              key={trait.id || trait.name}
            >
              <div>
                <TruncatedText value={trait.name} />
              </div>
              <div>
                <TruncatedText
                  value={this.formatValue(trait)}
                  href={this.getHref(trait.value)}
                />
              </div>
            </div>
          ))}
          {showMoreText && (
            <div
              data-testid="more-text"
              className={styles &&styles.showMore}
              onClick={() => this.toggleShowMore()}
            >
              {showMoreText}
            </div>
          )}
        </div>
      </div>
    );
  }
}
