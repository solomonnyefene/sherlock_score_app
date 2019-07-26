import Button from "components/button";
import MaterialIcon from "material-icons-react";
import React, { Component } from "react";
import Slack from "./slack";
import Toggle from "react-toggle";
import styles from "./index.module.scss";

class Score extends Component {
  createOrUpdateConnection = ({ active, config }) => {
    const { authorization, connection, score, refetch, productId } = this.props;

    const method = !!connection ? "PUT" : "POST";

    fetch(
      `/products/${productId}/scores/${score.id}/connection_authorizations/${
        authorization.integration
      }/connections/${!!connection ? connection.id : ""}`,
      {
        method,
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          active,
          config: config || (connection && connection.config) || {}
        })
      }
    )
      .then(r => r.json())
      .then(refetch)
      .catch(e => {
        console.error(e);
        alert(e.message);
      });
  };

  onToggle = e => this.createOrUpdateConnection({ active: e.target.checked });

  render() {
    const { connection, provider, score } = this.props;

    const active = !!connection ? connection.active : false;

    return (
      <div className={styles.score}>
        <div className={styles.header}>
          <h2>{score.name}</h2>
          <Toggle
            className={styles.toggle}
            checked={active}
            onChange={this.onToggle}
          />
        </div>

        {provider.name === "slack" && (
          <Slack
            createOrUpdateConnection={this.createOrUpdateConnection}
            {...this.props}
          />
        )}
      </div>
    );
  }
}

export default Score;
