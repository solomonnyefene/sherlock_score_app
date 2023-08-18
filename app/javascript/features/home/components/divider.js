import styles from './home.module.scss'
const Divider = ({label}) => {
  
  const Width = () => {
    let length = label.length;
    if(label === 'Today'){return '65px'};
    if(label === 'Yesterday'){return '100px'}
    else{
     if(length <= 14 ){return '140px'};
     if(length > 14){return  '180px'}
    }
  }
    return (
        <div className={styles.divider}>
          <div 
            css={{
              position:"relative",
              width: Width() ,
              left: "17px",
              top: 10,
              marginBottom: 20,
              border: '1px solid silver',
              borderRadius: 20,
              padding: 7,
              textAlign: "center",
              background:"#fff"
            }}>
             {label}
          </div>
          <hr css={{marginTop:'-25px', color:'silver'}}/>
        </div>
    )
}
export default Divider;