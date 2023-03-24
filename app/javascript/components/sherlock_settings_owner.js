import api from '../api';
import Button from './button_with_icon';
import Icon from './core/icon';
import Message from '../features/score/components/loading_bar';
import React from 'react';
import Select from 'react-select';
import { Link } from 'react-router-dom';
import { ProductContext } from '../lib/context';
import { SherlockSettingsHeader } from './sherlock_settings_header';
import { useQuery, useMutation } from 'react-query';
import SherolockSettingsOnwerAutomatic from './sherlock_settings_owner_automatic';
import SherolockSettingsOnwerManual from './sherlock_settings_owner_manual';
import styles from './sherlock_settings_owner.module.scss'


// Public: Display a way to choose the trait to be used as account owner.
//
// onChangeOwner   - A function to call when clicking on update button. It requires
//                   an object representing the new traits as its argument. ie.
//
//                   :owner_email_trait - String for the name of the email trait
//                   :owner_name_trait  - String for the name of the name trait
//
// ownerEmailTrait - A String of the email trait name.
// ownerNameTrait  - A String of the name trait name.
// traits          - An Array of Object representing the traits, using the format
//                   expected by the `select` component. ie.
//
//                   :value   - String ID for the owner.
//                   :label - String representing the owner, either name or email.
//
// Returns React.Node
export const SherlockSettingsOwner = ({
  onSave = () => {},
  onCloseMessage = () => {},
  ownerEmailTrait,
  ownerNameTrait,
  showMessage,
  traits,
}) => {

  const [email, setEmail] = React.useState({
    value: ownerEmailTrait,
    label: ownerEmailTrait,
  });
  const [name, setName] = React.useState({
    value: ownerNameTrait,
    label: ownerNameTrait,
  });

  const product =  window.Score.product;
  const defaultSettingsType = product.setOwnerManually === "true" ? 'manual' : 'automatic';
  let defaultCheked =  product.applyAccountOwner === "true" ? true : false;
 
  const [checked, setChecked] = React.useState(defaultCheked);
  const [settingsType, setSettingsType] = React.useState(defaultSettingsType);

  const update = () => {
    if(settingsType === "manual"){
      onSave({
        set_owner_manually: true,
        apply_account_owner: checked 
      })
    }else{
      onSave({
        owner_email_trait: email.value,
        owner_name_trait: name.value,
        set_owner_manually: false,
        apply_account_owner: false
     })
    }
    window.scrollTo(0,0)
  };

  const settingTypes = [
  {
    key: 'manual',
    render: 
            <SherolockSettingsOnwerManual
               checked={checked}
               active={settingsType} 
               onCheck={()=>setChecked(!checked)}
               onChange={(type)=>setSettingsType(type)}
            />
            },
  {
    key: 'automatic',
    render: <SherolockSettingsOnwerAutomatic
              traits={traits}
              name={name}
              email={email}
              setEmail={setEmail}
              active={settingsType} 
              changeName={setName}
              onChange={(type)=>setSettingsType(type)}
           />,
  }
] 

  return (
    <>
      <Message
        backgroundColor="#13CB88"
        display={showMessage ? 'flex' : 'none'}
      >
        <div className="flex items-center justify-between w-full">
          <strong>Brilliant! Your settings have been saved.</strong>
          <div onClick={onCloseMessage}>
            <Icon className="cursor-pointer text-xl" icon={Icon.CLOSE} />
          </div>
        </div>
      </Message>
      <SherlockSettingsHeader />
      <div className="bg-white border border-solid border-gray-400 flex flex-col items-center justify-center m-8 p-8 pb-12 shadow-md">
        <h1 className="font-bold my-4 text-xl text-gray-900">
          Set Owners in Sherlock
        </h1>
        <div style={{width: '700px', margin: 'auto', textAlign:'center', lineHeight:1.5, marginBottom:'20px'}}>
           Decide how you want Owners to be set in Sherlock.
            MANUALLY will allow you to set each Account or User
             Owner manually via a dropdown in Sherlock. 
            AUTOMATICALLY will allow you to select a trait that
             will be used to automatically set Owners. 
             <br />
             <Link to="test.com"><u>Learn more about setting Owners here.</u></Link>
        </div>
      
        <div className={styles.options_wrap}>
          {
            settingTypes.map(({key, render}) => {
              return(
                <div key={{key}}>
                  {render}
                </div>
              )
            })
          }
        </div>

        <Button className="mt-4" variant="primary" onClick={update}>
          Save changes
        </Button>
      </div>
    </>
  );
};

const WithData = () => {
  const [showMessage, setShowMessage] = React.useState(false);
  const { ownerEmailTrait, ownerNameTrait } = React.useContext(ProductContext);
  const fetchTraits = () => api.get('/app/traits');
  const { data = [], loading } = useQuery('traits', fetchTraits, {
    refetchOnMount: false,
  });

  const updateProduct = (params) => api.put('/app/product', params);

  const [mutate] = useMutation(updateProduct, {
    onSuccess: () => {
      setShowMessage(true);
    },
  });

  if (loading) return null;

  const traits = data.map(({ id, name, scope }) => ({
    value: name,
    label: name,
    scope: scope
  }));

  return (
    <SherlockSettingsOwner
      onSave={mutate}
      onCloseMessage={() => setShowMessage(false)}
      ownerEmailTrait={ownerEmailTrait}
      ownerNameTrait={ownerNameTrait}
      showMessage={showMessage}
      traits={traits}
    />
  );
};

export default React.memo(WithData);
