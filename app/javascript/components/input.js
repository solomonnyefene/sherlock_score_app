import React from 'react'
import classNames from 'classnames'
import styles from './input.scss'

export default ({className, ...base}) => <input className={classNames(styles.scope, className)} {...base} />