# Slack Flows
All of our Slack messages are organized into "flows" - flows are
basically conversations. Flows handle responses given to them by the `SlackResponseWorker`.

Each flow is made up of multiple messages and is usually linear:
`initial message -> response -> follow up message -> response -> good-bye message`

Read through these docs to understand Slack's messaging API before reading on: https://api.slack.com/docs/messages.

The context of a response is found by splitting the response's `callback_id` by a `:`. A response where `callback_id: "daily_diff:1"` translates to the `Daily` flow and the score with the ID 1.

The user action is defined in the response and is tied to a button click
or a dropdown select by a user. Each flow has a `handle_response` method
that handles each action on case-by-case basis. Example from the `ListBySegment` flow:
```
def handle_response
  if ['inactive', 'least_engaged', 'passive', 'engaged', 'most_engaged'].include? action
    api.respond_with_url response_url, user_list_message
  elsif action === 'clear_list'
    delete_user_list_message
  end
end
```
