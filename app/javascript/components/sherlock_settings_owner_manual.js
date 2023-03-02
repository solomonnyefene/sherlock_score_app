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
            <Radio
            name="manual" 
            value="manual"
            onChange={onChange} 
            currentValue={active} 
            />
         </span>

         <div onClick={()=>onChange('manual')}  
             style={{border: active === "manual" && '1px solid #f2e335'}}
            className={styles.container}>
            <h2  className='font-semibold'>MANUALLY</h2>
            <Subheading>
               Set Owners Manually based on teammates you have in Sherlock.
            </Subheading>

            {
               active === 'manual' && 
               <div style={{margin: '50px 0px 25px 0px'}}>
                  <input type="checkbox"
                    checked={checked} 
                    value={checked}
                    onChange={onCheck}
                    readOnly />&nbsp;
                  <span>Apply any Account Owners to Users belonging to this Account</span>
                  <br />
               </div>
            }
         </div> 
     </>
    )
}
export default  SherolockSettingsOwnerManual;
