import segmen_icon from './copper.png';
import styles from './segment.module.scss'

export const CopperLogo  = ({active}) => {
  return <img src={segmen_icon}
  className={active? styles.active : styles.inactive}
/>
}
export const CopperLogoSmall  = ({height, marginRight}) => {
 return <img src={segmen_icon} 
   style={{height: height || 25,
    marginRight: marginRight || 4
  }}
 />
}
