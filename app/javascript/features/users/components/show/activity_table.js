import React from "react";
import PropTypes from "prop-types";
import { observer, PropTypes as MobxTypes } from "mobx-react";
import isNil from "lodash/isNil";
import orderBy from 'lodash/orderBy';

import styles from "./activity_table.module.scss";
import Table from "components/new_table";
import KpiModal from "components/kpi_modal/containers/kpi_modal";
import {
  NumberCell,
  Percent,
  ExpandableLink
} from "components/new_table/cells";
import { numeric, round } from "util/format";
import { injectStores } from "lib/stores";
import lookup from "decorators/simple_lookup";

const stores = {
  scoresStore: "scoresStore"
};

const path = ({ id, scoresStore, lookback, scope }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/${scope}/${id}/events`;

  return isNil(lookback) ? url : `${url}?lookback=${lookback}`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
  || prevProps.lookback !== props.lookback
  || prevProps.id !== props.id
)

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
export default class ActivityTableContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookback: PropTypes.number
  };

  state = {
    showUnscored: false,
    openExpandModal: false,
    expandModalEvent: null,
  };

  componentDidUpdate(prevProps) {
    const { lookup } = this.props;

    if (prevProps.lookup !== lookup) {
      this.buildTitle();
    }
  }

  getColumns() {
    const scoreId = this.props.scoresStore.currentScoreId;

    return [
      {
        id: "name",
        name: "Event",
        width: 350,
        render: ({ row: { id, name, _original } }) => (
          <ExpandableLink
            text={name}
            linkTo={`/scores/${scoreId}/activity/${id || _original.id}`}
            onExpandClick={() => this.openExpandModal(id || _original.id)}
          />
        ),
        accessor: row => row.name
      },
      {
        id: "counts",
        name: "Times",
        width: 120,
        render: ({ value }) => <NumberCell value={numeric(round(value, 1))} />,
        accessor: row => row.total_events
      },
      {
        id: "weight",
        name: "Weight",
        width: 120,
        render: ({ value }) => (
          <NumberCell value={value ? numeric(value) : null} />
        ),
        accessor: row => row.weight
      },
      {
        id: "totalWeight",
        name: "Total Weight",
        width: 160,
        render: ({ value }) => (
          <NumberCell value={value ? numeric(round(value, 1)) : null} />
        ),
        accessor: row => row.total_score
      },
      {
        id: "percent",
        name: "% of Score",
        minWidth: 140,
        render: ({ value }) => <Percent value={round(value * 100, 1)} />,
        accessor: row => row.percentage_of_total_score
      }
    ];
  }

  toggleShowUnscored = () => {
    this.setState(({ showUnscored }) => ({ showUnscored: !showUnscored }));
  };

  openExpandModal = expandModalEvent => {
    this.setState({
      expandModalEvent,
      openExpandModal: true
    });
  };

  closeExpandModal = () => {
    this.setState({
      openExpandModal: false
    });
  };

  buildTitle = () => {
    const {
      lookup,
      setTitle,
      scoresStore: {
        currentScore: {
          events,
        },
      },
    } = this.props;

    const data = lookup
      ? lookup.results//.filter(event => event.total_events)
      : [];

    const adoptedEvents = data.filter(event => event.weight && event.total_events).length;

    setTitle({
      adoptedEvents,
      totalEvents: events.length,
    });
  };

  render() {
    const { openExpandModal, expandModalEvent } = this.state;

    const { id, scope, lookup, entityName } = this.props;

    const data = lookup ? lookup.results : [];

    const loading = Boolean(!lookup);
    const scoredEvent = data.find(event => event.weight);
    const unscoredEvent = data.find(event => !event.weight);
    const showToggle = scoredEvent && unscoredEvent;

    const filteredData = showToggle
      ? data.filter(event => this.state.showUnscored || event.weight)
      : data;

    const sortedData = orderBy(filteredData, ['total_events', 'weight'], ['DESC', 'DESC']);
    sortedData.forEach(item => console.log(`Events: ${item.total_events}`, `Weight: ${item.weight}`))

    return (
      <React.Fragment>
        <Table
          columns={this.getColumns()}
          data={sortedData}
          pageSize={sortedData.length}
          showPagination={false}
          loading={loading}
        />
        {showToggle && (
          <div className={styles.unscoredToggle}>
            <a onClick={this.toggleShowUnscored}>
              {`${this.state.showUnscored ? "Hide" : "Show"} unscored events`}
            </a>
          </div>
        )}
        <KpiModal
          scope={scope}
          entityId={id}
          entityName={entityName}
          open={openExpandModal}
          eventId={expandModalEvent}
          closeModal={this.closeExpandModal}
        />
      </React.Fragment>
    );
  }
}
