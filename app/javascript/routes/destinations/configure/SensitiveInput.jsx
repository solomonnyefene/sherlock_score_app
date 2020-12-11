import React, { Fragment, useState, useCallback, useRef } from 'react'
import Button from 'components/button_with_icon';

const SensitiveInput = ({
  maskedValue,
  onChange,
  placeholder
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [value, setValue] = useState('')

  const onEdit = useCallback(() => {
    setIsEditing(true)
    setValue('')
  }, [isEditing])

  const onCancel = useCallback(() => {
    setIsEditing(false)
    setValue('')
  }, [isEditing])

  const onSave = useCallback(() => {
    onChange(value)
    setIsEditing(false)
    setValue('')
  }, [isEditing, value])

  let buttons = (
    <Button
        onClick={onEdit}
        css={{
          color: '#4d556a',
          minHeight: 'initial',
        }}
        className="ml-2"
        variant="outline">
        Edit
      </Button>
  )

  if (isEditing) {
    buttons = (
      <Fragment>
        <Button
            onClick={onCancel}
            css={{
              color: '#4d556a',
              minHeight: 'initial',
            }}
            className="ml-2"
            variant="outline">
            Cancel
        </Button>
        <Button
            onClick={onSave}
            css={{
              color: '#4d556a',
              minHeight: 'initial',
            }}
            className="ml-2"
            variant="outline">
            Save
        </Button>
      </Fragment>
    )
  }

  return (
    <div className="flex flex-row">
      <input
        disabled={!isEditing}
        placeholder={placeholder}
        className="border border-solid border-gray-300 p-2 text-black text-base flex-1"
        onChange={e => setValue(e.target.value)}
        type="text"
        value={isEditing ? value : maskedValue}
      />
      { buttons }
    </div>
  )
}

export default SensitiveInput
