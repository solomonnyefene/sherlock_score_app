import Button from "components/button";
import MaterialIcon from "material-icons-react";
import React, { Component } from "react";
import Select from "components/km_select";
import currentProductStore from "features/current_product/store";
import listStyles from "./slack.module.scss";
import styles from "./index.module.scss";

class Channel extends Component {
  renderRealtime(props) {
    const { id, name } = props;

    return (
      <span>
        <b>#{name}</b>
      </span>
    );
  }

  render() {
    return (
      <div className={listStyles.configuration}>
        <div className={listStyles.summary}>
          {this.renderRealtime(this.props)}
        </div>
        <div className={listStyles.actions}>
          <a onClick={this.props.onDelete} className={listStyles.delete}>
            <MaterialIcon icon="delete" size={16} />
          </a>
        </div>
      </div>
    );
  }
}

class Slack extends Component {
  state = {
    selectedChannel: null,
    slackChannels: []
  };

  componentWillMount() {
    fetch(`/app/products/${currentProductStore.id}/slack/channels`, {
      credentials: "same-origin"
    })
      .then(r => r.json())
      .then(({ channels }) => {
        this.setState({ slackChannels: channels });
      });
  }

  onChannelChange = ({ key, name }) =>
    this.setState({ selectedChannel: { id: key, name } });

  onAddChannel = () => {
    const { selectedChannel } = this.state;
    const { authorization, connection, createOrUpdateConnection } = this.props;
    const config = !!connection ? connection.config : {};

    // Sanity checks.
    if (!selectedChannel) {
      return;
    }

    if (
      connection &&
      connection.config.channels &&
      connection.config.channels.find(c => c.id === selectedChannel.id)
    ) {
      alert("Channel already added.");
      return;
    }

    // Create or update the config.
    createOrUpdateConnection({
      config: {
        ...config,
        channels: !!config.channels
          ? [...config.channels, selectedChannel]
          : [selectedChannel]
      }
    });
  };

  onDeleteChannel = id => {
    const { authorization, connection, createOrUpdateConnection } = this.props;
    const config = !!connection ? connection.config : {};

    // Sanity checks.
    if (!id) {
      return;
    }

    if (
      connection &&
      connection.config.channels &&
      !connection.config.channels.find(c => c.id === id)
    ) {
      alert("Channel already added.");
      return;
    }

    // Delete the channel object.
    const index = connection.config.channels.findIndex(c => c.id === id);
    config.channels.splice(index, 1);

    createOrUpdateConnection({
      config: config
    });
  };

  render() {
    const { slackChannels, selectedChannel } = this.state;
    const { connection } = this.props;
    const config = !!connection ? connection.config : {};
    const { channels = [] } = config;

    const channelList = channels.map(channel => (
      <Channel onDelete={() => this.onDeleteChannel(channel.id)} {...channel} />
    ));
    const options = slackChannels.map(c => ({ key: c.id, name: c.name }));

    return [
      <div className={styles.options}>
        {channelList.length ? (
          channelList
        ) : (
          <span>
            Select and add a channel to start receiving daily updates.
          </span>
        )}
      </div>,
      <div className={styles.footer}>
        <Select options={options} onChange={this.onChannelChange} />
        <Button disabled={!selectedChannel} onClick={this.onAddChannel}>
          Add Channel
        </Button>
      </div>
    ];
  }
}

export default Slack;
