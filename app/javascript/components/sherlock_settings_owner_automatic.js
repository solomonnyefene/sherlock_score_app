import React from  'react';
import Subheading from './subheading';
import Select from 'react-select';
import Radio from './core/radio';
import styles from './sherlock_settings_owner.module.scss'

const SherolockSettingsOwnerAutomatic = ({
    active, onChange, setEmail, changeName, email, name, traits
}) => {
    const userTraits = traits.filter((trait) => { 
        return trait.scope === 'user';
    });

    const accountTraits = traits.filter((trait) => { 
        return  trait.scope === 'group';
    });


    return (
        <>
          <span style={{position:'absolute', left:'-30px'}}>
            <Radio 
                name={name} 
                value="automatic" 
                onChange={onChange}  
                currentValue={active} 
                />
           </span>
         <div style={{position:'relative', display:'inline-block', width:'10px'}}>
         <div onClick={()=>onChange('automatic')} 
           style={{border: active === "automatic" && '1px solid #f2e335'}}
           className={styles.container}>
            <h2 className='font-semibold'>AUTOMATICALLY</h2>
                <Subheading>
                 Set Sherlock Owners automatically by selecting a user and account trait you want Sherlock to use.
                </Subheading>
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
                        options={userTraits}
                        value={name}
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
                        options={accountTraits}
                        value={email}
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
