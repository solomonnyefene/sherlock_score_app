import { useState } from 'react';
import segmen_icon from './segment.png';
import styles from './segment.module.scss'

const SegmentIcon = ({active}) => {
  return (
    <img src={segmen_icon}
         className={active? styles.active : styles.inactive}
     />
  )
}
export default SegmentIcon