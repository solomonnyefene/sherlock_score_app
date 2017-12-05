/**
 * These are reactions related to slack configurations and listing.
 */
import store from 'modules/store'

const PREV_STEP = 'connections:slack/PREV_STEP'
const NEXT_STEP = 'connections:slack/NEXT_STEP'
const FETCH_SLACK_CHANNELS = 'connections:slack/FETCH_SLACK_CHANNELS'
const FORM_QUANTILES_UPDATE = 'connections:slack/FORM_QUANTILES_UPDATE'
const ADD_CHANNEL = 'connection:slack/ADD_CHANNEL'
const CHANNEL_SELECT_CHANGE = 'connection:slack/CHANNEL_SELECT_CHANGE'

// Define lsiteners
const mount = function mount(scoreId) {
  store.on(PREV_STEP, prevStep)
  store.on(NEXT_STEP, nextStep)
  store.on(FETCH_SLACK_CHANNELS, fetchSlackChannels)
  store.on(FORM_QUANTILES_UPDATE, updateFormQuantiles)
  store.on(CHANNEL_SELECT_CHANGE, updateSelectedChannel(scoreId))
  store.on(ADD_CHANNEL, addChannel(scoreId))
}

// @NOTE These don't increment or decrement because there are only two steps.
const prevStep = scoreId =>
  store.get().connection.ui.configure[scoreId].formState.set('step', 1)

const nextStep = scoreId =>
  store.get().connection.ui.configure[scoreId].formState.set('step', 2)

const fetchSlackChannels = () => {
  const currentProductId = store.get().product.currentProductId
  store.get().connection.data.slackChannels.set('fetching', true)
  fetch(`/products/${ currentProductId }/slack_channels/`, {
    credentials: 'same-origin'
  })
  .then(r => r.json())
  .then(response => {
    const channels = response.data.slackChannels
    const state = store.get().connection.data

    // Normalize our data.
    const productIds = [currentProductId]
    const byProductId = {
      [currentProductId]: channels
    }

    // We want to overwrite any current data in state.
    state.set('slackChannels', {
      productIds,
      byProductId,
      fetching: false,
    })
  })
  .catch(err => {
    console.error(err)
    alert(err)
  })
}

const updateFormQuantiles = ({ scoreId, type, quantile }) => {
  const formState = store.get().connection.ui.configure[scoreId].formState

  if (type === 'add') {
    formState.quantiles.push(quantile)
  } else if (type === 'remove') {
    const index = formState.quantiles.indexOf(quantile)
    formState.quantiles.splice(index, 1)
  }
}

const updateSelectedChannel = scoreId => channel =>
store.get().connection.ui.configure[scoreId].formState.set('__selectedChannelId', channel)

const addChannel = scoreId => () => {
  const currentProductId = store.get().product.currentProductId
  const formState = store.get().connection.ui.configure[scoreId].formState
  const selectedChannelId = formState.__selectedChannelId
  const channel =
    store.get().connection.data.slackChannels.byProductId[currentProductId]
    .find(c => c.id === selectedChannelId)

  formState.channels.push({
    id: channel.id,
    name: channel.name
  })
}

export default mount
export {
  PREV_STEP,
  NEXT_STEP,
  FETCH_SLACK_CHANNELS,
  FORM_QUANTILES_UPDATE,
  ADD_CHANNEL,
  CHANNEL_SELECT_CHANGE
}
