import segmen_icon from './segment.png';
import styles from './segment.module.scss'

export const SegmentLogo  = ({active}) => {
  return <img src={segmen_icon}
  className={active? styles.active : styles.inactive}
/>
}
export const SegmentLogoSmall  = ({height, marginRight}) => {
 return <img src={segmen_icon} 
   style={{height: height || 25,
    marginRight: marginRight || 4
  }}
 />
}
