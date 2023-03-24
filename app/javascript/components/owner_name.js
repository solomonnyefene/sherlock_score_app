import Icon from './core/icon';
import React from 'react';
import Select from 'react-select';
import ReactTooltip from 'react-tooltip';
import { Link } from 'react-router-dom';
import api from 'api';


// Public: Display the owner name and provide a link to the settings page
//         to modify the configuration of the value.
//
// name      - A String for the name of the owner.
//
// Return React.Node




export const OwnerName = ({targetId,  scoreId, scope, ...props}) => {
  const [open, setOpen] = React.useState(false);
  const [data, setData] = React.useState([]);
  const [name, setName] = React.useState(props.name);

  const fetchData = () => api.get(`/app/scores/${scoreId}/${scope}`);
  const updateOption = (ownerId) => api.post(`/app/scores/${scoreId}/${scope}/set_owner/${targetId}?owner_id=${ownerId}`);

  React.useEffect(() => {
    const promise = Promise.resolve(fetchData());
    promise.then((result) => {
      setData(result.results)
    });
  }, []);

  const options = data.map((d) => {
    return {value: d.id, label: scope === 'users' ? d.email : d.display_name}
  })

  const setOwner = ({value, label}) => {
    const promise = Promise.resolve(updateOption( value));
    setName(label)
  }


  return (
    <div className="relative">
      <div className="group border-solid border-b border-gray-300 px-6 py-4 flex flex-1 justify-between">
        <p>Owner</p>
        <div className="flex">
          <p className="font-bold mr-2">{name || 'No name'}</p>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {
               window.Score.product.setOwnerManually === "true" ?              
              <span onClick={()=>setOpen(!open)}><Icon className="text-black ml-1" icon={Icon.COG} /></span>
              :
              <Link to="/sherlock-settings/owners" data-tip data-for="owner-link">
               <Icon className="text-black ml-1" icon={Icon.COG} />
              </Link>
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
          {
            open &&
              <div style={selectStyle}>
                <Select
                  onChange={(e) => {setOwner(e)}}
                  options={options}
                  defaultValue={name}
                />
              </div>
          }
    </div>
  );
};
export default OwnerName;

const selectStyle = {
  position:'relative',
  margin: '0px 10px'
}
