import React from  'react';
import Subheading from './subheading';
import styles from './sherlock_settings_owner.module.scss'
import Radio from './core/radio';

const SherolockSettingsOwnerManual = ({
   active, 
   onChange,
   checked,
   onCheck
 }) => {
    return (
     <>
        <span style={{position:'absolute', left:'-30px'}}>
         <span  className={styles.radio}>
             <Radio
            name="manual" 
            value="manual"
            onChange={onChange} 
            currentValue={active} 
            />
         </span>
         </span>

         <div onClick={()=>onChange('manual')}  
             style={{border: active === "manual" && '1px solid #f2e335'}}
            className={styles.container}>
            <h2  data-testid="setting-option" style={{margin: '0'}} className='font-semibold'>MANUALLY</h2>
             <span style={{position: 'absolute', top: '12px'}}>
               <Subheading fontSize="16px">
                  Manually set ownership to any teammates you have in Sherlock.
               </Subheading>
             </span>

            {
               active === 'manual'  && 
               <div style={{margin: '50px 0px 25px 0px', verticalAlign: 'middle'}}>
                  <input type="checkbox"
                    checked={checked} 
                    value={checked}
                    onChange={onCheck}
                    readOnly />&nbsp;
                  <span style={{position:'relative', top:'-1.4px'}}>Apply Account Owners to Users belonging to this Account</span>
                  <br />
               </div>
            }
         </div> 
     </>
    )
}
export default  SherolockSettingsOwnerManual;
