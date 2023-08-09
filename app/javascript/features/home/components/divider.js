import styles from './home.module.scss'
const Divider = ({label}) => {
    return (
        <div className={styles.divider}>
          <div className={styles.history_label}> {label} </div>
          <hr style={{marginTop:'-35px', color:'#D3DAE4'}}/>
        </div>
    )
}
export default Divider;