import nonValid from "lib/nonValid";

export default (objToValid, alert) => {
  const schemaValidateError = [
    {
      key: "name",
      message: "Please name your alert"
    },
    {
      key: "channel",
      message: "Please select a channel"
    },
    {
      key: "slack_channel_id",
      message: "Please select a Slack channel"
    },
    {
      key: "type",
      message: "Please select a trigger"
    },
    {
      key: "score_id",
      message: "Please select a score profile"
    },
    {
      key: "segment_id",
      message: "Please select a segment"
    },
    {
      key: "frequency",
      message: "Please select a frequency"
    }
  ];

  const itemError = nonValid(objToValid, schemaValidateError);
  if (itemError) {
    alert(itemError.message)
    return true;
  }
  return;
};
