import React from 'react'
import TimelineEvent from './TimelineEvent'
import Task from './Task'

const Hubspot = props => {
  switch(props.stepData.action.value.key) {
    case 'create_task':
      return <Task {...props} />
    case 'timeline_event':
      return <TimelineEvent {...props} />
  }

  return null
}

export default Hubspot
