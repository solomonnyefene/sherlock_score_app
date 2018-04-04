import React, { Component } from 'react'
import classNames from 'classnames'
import styles from './blank.scss'
import logo from './layout/logo.png';


export default class Blank extends Component {
  componentDidMount() {
    analytics.track('Connected to Segment');
  }

  render() {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <img className={styles.logo} src={logo} alt="Sherlock" />
          <div className={styles.content}>
            <div className={classNames(styles.col, styles.copy)}>
              <h1 className={styles.title}>You've connected us to Segment!<br />We're almost there...</h1>
              <p className={styles.message}>
                We're gathering your data now and will have it ready by tomorrow. In the meantime,
                here's an overview of what to expect when you check back.
              </p>
            </div>
            <div className={styles.col}>
              <iframe width="560" height="315" src="https://www.youtube.com/embed/93uxQVVZpZg" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>
            </div>
          </div>
        </div>
      </div>
    )
  }
}
