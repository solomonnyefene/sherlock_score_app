import React from 'react';
import classnames from 'classnames';

import styles from './step.scss';

export default class Step extends React.Component {
  render() {
    const { number, title, sections, done } = this.props;

    return (
      <div className={styles.container}>
        <div className={styles.titleSection}>
          <div className={styles.stepNumber}>
            <div className={classnames(styles.numberWrapper, done && styles.done)}>
              {number}
            </div>
          </div>
          <div className={styles.title}>
            {title}
          </div>
        </div>
        <div className={styles.content}>
          {sections.map(section => (
            <div className={styles.section} key={section.title}>
              <p className={styles.sectionTitle}>
                {section.title}
              </p>
              {section.content}
            </div>
          ))}
        </div>
      </div>
    );
  }
}
