/**
 * These are reactions related to slack configurations and listing.
 */
import store from 'modules/store'

const PREV_STEP = 'connections:slack/PREV_STEP'
const NEXT_STEP = 'connections:slack/NEXT_STEP'
const FETCH_SLACK_CHANNELS = 'connections:slack/FETCH_SLACK_CHANNELS'

// Define lsiteners
const mount = function mount() {
  store.on(PREV_STEP, prevStep)
  store.on(NEXT_STEP, nextStep)
  store.on(FETCH_SLACK_CHANNELS, fetchSlackChannels)
}

// @NOTE These don't increment or decrement because there are only two steps.
const prevStep = scoreId =>
  store.get().connection.ui.configure[scoreId].formState.set('step', 1)

const nextStep = scoreId =>
  store.get().connection.ui.configure[scoreId].formState.set('step', 2)

const fetchSlackChannels = () => {
  const currentProductId = store.get().product.currentProductId
  fetch(`/products/${ currentProductId }/slack_channels/`, {
    credentials: 'same-origin'
  })
  .then(r => r.json())
  .then(response => {
    const channels = response.data.slackChannels
    // Normalize the data.

    // Update state.
  })
  .catch(err => alert(err))
}

export default mount
export {
  PREV_STEP,
  NEXT_STEP,
  FETCH_SLACK_CHANNELS
}
