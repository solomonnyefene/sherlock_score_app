import Icon from './core/icon';
import React from 'react';
import Select from 'react-select';
import ReactTooltip from 'react-tooltip';
import { Link } from 'react-router-dom';
import api from '../api';
import { capitalize } from 'lodash';


// Public: Display the owner name and provide a link to the settings page
//         to modify the configuration of the value.
//
// name      - A String for the name of the owner.
//
// Return React.Node


export const OwnerName = ({ownerName, targetId,  scoreId, scope, ...props}) => {
  const [open, setOpen] = React.useState(false);
  const [data, setData] = React.useState([]);
  const [name, setName] = React.useState(null);
  const [notice, setNotice] = React.useState(false);
  
  let product_id, user, product;
  if(window.Score && window.Score.product){
    product_id = window.Score.product.id;
    user = window.Score.user.email;
    product = window.Score.product;
  }

  const boxRef = React.useRef();
  const permitted_users = [
    'derek@sherlockscore.com',
    'jkwarteng@ext.copper.com',
    'snyefene@ext.copper.com'
  ]
  const isPermitted = permitted_users.includes(user);
  
  const fetchData = () => api.get(`/accounts/${product_id}/accounts_users`);
  const _setOwner = (ownerId) => api.post(`/app/scores/${scoreId}/${scope}/set_owner/${targetId}?owner_id=${ownerId}`);

  React.useEffect(() => {
    const promise = Promise.resolve(fetchData());
    promise.then((result) => {
      setData(result.accounts_users)
    });
  }, []);

  const options = (data || []).map((d) => {
    return {value: d.id, label:  d.name}
  })

  const defaultOption = options.filter((option) => {
    return capitalize(option.label) === capitalize(ownerName);
  });

  const setOwner = ({value, label}) => {
    const promise = Promise.resolve(_setOwner( value));
    promise.then((result) => {
      setName(result.owner_name);
      setNotice(true);
      setOpen(false);

      setInterval(() => {
         setNotice(false);
      }, 2000)
    });
  }
  console.log('OPEN', open)
  console.log('PERMITTED', isPermitted)

  return (
    <div className="relative" >
      <div className="group border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
        <p>Owner</p>
        <div className="flex">
          <p className="font-bold mr-2" >
            {
              open &&  isPermitted ?
              <span data-testid="select-container" style={selectStyle} >
                 <Select
                   onChange={(e) => {setOwner(e)}}
                   options={options}
                   defaultValue={defaultOption}
                 />
               </span>
              :
              <>
               {notice && <b><Icon className="text-black ml-1 " icon={Icon.CHECK}  style={{color:'green'}}/></b>}&nbsp;
               {(name? name : ownerName) || 'No name' }
              </>
            }
         
          </p>

          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {
              !open &&
               <>
                {
                    product && product.setOwnerManually === "true" &&  isPermitted ?              
                    <span onClick={()=>setOpen(!open)}><Icon className="text-black ml-1" icon={Icon.EDIT} /></span>
                    :
                    <Link to="/sherlock-settings/owners" data-tip data-for="owner-link">
                    <Icon className="text-black ml-1" icon={Icon.EDIT} />
                    </Link>
                }
               </>
            }
          </div>
           
          <ReactTooltip
            effect="solid"
            id="owner-link"
            place="bottom"
            type="dark">
            <p className="px-2 py-1">Owner trait settings</p>
          </ReactTooltip>
        </div>
      </div>
        
    </div>
  );
};
export default OwnerName;

const selectStyle = {
  position:'relative',
  margin: '0px 10px',
  width: '180px',
  marginRight: '-20px',
  marginTop:'-5px'
}