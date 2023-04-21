import React from  'react';
import Subheading from './subheading';
import Select from 'react-select';
import Radio from './core/radio';
import styles from './../components/sherlock_settings_owner.module.scss'

const defaults = {
    user: {
        label: 'No owner trait',
        key:'no_owner_trait',
        scope: 'user'
    },
    group: {
        label: 'No owner trait',
        key:'no_owner_trait',
        scope: 'group'
    }
}

const SherolockSettingsOwnerAutomatic = ({
    active, onChange, setEmail, changeName, email, name, traits
}) => {
    const userTraits = (traits || []).filter((trait) => { 
        return trait.scope === 'user';
    });

    const accountTraits = (traits || []).filter((trait) => { 
        return  trait.scope === 'group';
    });
   

    return (
        <>
          <span style={{position:'absolute', left:'-30px'}}>
            <span className={styles.radio}>
                <Radio 
                    data-testid="radio-btn"
                    name="automatic" 
                    value="automatic" 
                    onChange={onChange}  
                    currentValue={active} 
                    />
              </span>
           </span>
         <div style={{position:'relative', display:'inline-block', width:'10px'}}>
         <div 
            onClick={()=>onChange('automatic')} 
           style={{border: active === "automatic" && '1px solid #f2e335'}}
           className={styles.container}>
            <h2 data-testid="setting-title" className='font-semibold'>AUTOMATICALLY</h2>
               <div style={{position:'relative', top:'-12px', width: '100%'}}>
                 <Subheading fontSize="16px">
                  Automatically set ownership based on a trait you are syncing with Sherlock.
                </Subheading>
               </div>
            {
                active === 'automatic' && 
            <div className="bg-white  mt-5 flex flex-col items-center justify-center ">                
                <div className="grid grid-cols-2 col-gap-4 my-4">
                <div className="w-64">
                    <label className="block text-center font-semibold">
                     User Owner Trait
                    </label>
                    
                    <div>
                        <Select
                            className="w-full my-4"
                            onChange={(name) => changeName(name)}
                            options={[defaults.user, ...userTraits]}
                            value={name || defaults.user}
                        />
                    </div>
                    
                </div>
                <div className="w-64">
                    <label className="block text-center font-semibold">
                    Account Owner Trait
                    </label>
                    <Select
                        className="w-full my-4"
                        onChange={(email)=>setEmail(email)}
                        options={[defaults.group, ...accountTraits]}
                        value={email || defaults.group.key}
                    />
                </div>
                </div>
            </div>
            }
         </div> 
         </div>
      </>
    )
}
export default  React.memo(SherolockSettingsOwnerAutomatic);

