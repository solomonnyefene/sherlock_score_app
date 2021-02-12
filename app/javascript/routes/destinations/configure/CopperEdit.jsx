import React, { useState } from 'react'
import { useMutation } from 'react-query'
import SensitiveInput from './SensitiveInput.jsx'
import Body from 'components/body'
import api from '../../../api'

const CopperEdit = ({
  refresh,
  id,
  apiToken = '',
  email: baseEmail = '',
  createNewRecords: baseCreateNewRecords = false,
  syncLeads: baseSyncLeads = false
}) => {
  const [email, setEmail] = useState(baseEmail)
  const [createNewRecords, setCreateNewRecords] = useState(baseCreateNewRecords)
  const [syncLeads, setSyncLeads] = useState(baseSyncLeads)

  const [save] = useMutation((body) =>
    api.put(`/app/connection_authorizations/${id}`, body)
      .then(refresh)
  )

  const onApiTokenChange = (value) => {
    save({ credentials: { api_token: value } })
  }

  const onEmailChange = (event) => {
    setEmail(event.target.value)
    save({ credentials: { email: event.target.value } })
  }

  const onCreateNewRecordsChange = (event) => {
    setCreateNewRecords(event.target.checked)
    save({ metadata: { createNewRecords: event.target.checked } })
  }

  const onSyncLeadsChange = (event) => {
    setSyncLeads(event.target.checked)
    save({ metadata: { syncLeads: event.target.checked } })
  }

  return (
    <div className="flex flex-col mb-4">
      <form>
        <label className="flex flex-col">
          <Body>
            Enter your Copper API token along with the email address of the user who generated the token to send data from Sherlock to Copper.
          </Body>
          <div className="my-4">
            <span className="font-bold text-gray-500 text-xs uppercase mb-1 block">
              Email Address
            </span>
            <input
              placeholder="Enter email address"
              className="border border-solid border-gray-300 min-w-full p-2 text-black text-base"
              onChange={onEmailChange}
              type="text"
              value={email}
            />
          </div>
          <div className="mb-4">
            <span className="font-bold text-gray-500 text-xs uppercase mb-1 block">
              API Token
            </span>
            <SensitiveInput placeholder="Enter API token" maskedValue={apiToken} onChange={onApiTokenChange} />
          </div>
          <div className="mb-4">
            <span className="font-bold text-gray-500 text-xs uppercase mb-2 block">
              Matching Behavior
            </span>
            <div className="mb-2">
              <input className="mr-2" type="checkbox" checked={createNewRecords} onChange={onCreateNewRecordsChange}  />
              <span>
                Create new person and company records in Copper when none are matched.
              </span>
            </div>
            <div className="mb-2">
              <input className="mr-2" type="checkbox" checked={syncLeads} onChange={onSyncLeadsChange}  />
              <span>
                Sync users in Sherlock with leads in Copper.
              </span>
            </div>
          </div>
        </label>
      </form>
    </div>
  )
}

export default CopperEdit
