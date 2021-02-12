import React, { Fragment, Component } from 'react';
import qs from 'qs';
import { Link } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { useMutation } from 'react-query';

import Body from 'components/body';
import Button from 'components/button_with_icon';
import DeleteButton from 'components/delete_button';
import Notification from 'components/notification';
import PageHeader from 'components/page_header';
import Score from './score';
import Title from 'components/title';
import allProviders from '../providers';
import api from '../../../api';
import currentProductStore from 'features/current_product/store';
import GmailConnection from '../../../components/gmail_connection';
import { injectStores } from 'lib/stores';
import CopperEdit from './CopperEdit.jsx';

const stores = {
  scoresStore: 'scoresStore',
};

export default
@injectStores(stores)
@observer
class ConfigureDestination extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  constructor(props) {
    super(props);

    const queryParams = this.parseQueryParams(props.location.search);
    if (queryParams.success) {
      const providerParam = props.match.params.provider;
      const provider = allProviders({
        hasGmailConnection: this.props.hasGmailConnection,
        premiumConnections: this.props.premiumConnections
      }).find((i) => i.name === providerParam);

      analytics.track('Destination integrated', {
        'Destination name': provider.readableName,
      });
    }
    this.state = {
      authorization: undefined,
      connected: this.props.location.state
        ? this.props.location.state.connected
        : queryParams.success,
      connections: [],
    };
  }

  componentDidMount() {
    this.fetchAuthorizationWithConnections();
  }

  fetchAuthorizationWithConnections = () => {
    const {
      match: {
        params: { provider: providerParam },
      },
    } = this.props;

    api
      .get(
        `/products/${currentProductStore.id}/connection_authorizations/${providerParam}`
      )
      .then((authorization) => {
        this.setState({
          authorization,
          connections: authorization.connections,
          connected: !!authorization
        });
      })
      .catch((error) => {
        console.log(error);
      });
  };

  parseQueryParams(searchString) {
    return qs.parse(searchString.substring(1));
  }

  renderScores = (provider) => {
    const { authorization, connections } = this.state;
    const {
      scoresStore: { scores },
    } = this.props;

    return scores.items.map((score) => {
      const connection = connections.find((c) => c.score_id === score.id);

      return (
        <Score
          authorization={authorization}
          connection={connection}
          key={score.id}
          productId={currentProductStore.id}
          provider={provider}
          refetch={this.fetchAuthorizationWithConnections}
          score={score}
        />
      );
    });
  };

  renderConfigure = (provider) => {
    const { authorization, authorization: { id } = {} } = this.state;
    const isSlack = provider.name === 'slack';

    return (
      <>
        <Title>Configure {provider.readableName}</Title>
        {provider.name === 'segment' && id && (
          <WriteKeyEdit id={id} writeKey={authorization?.metadata?.write_key} />
        )}
        {provider.name === 'copper' && id && (
          <CopperEdit
            refresh={this.fetchAuthorizationWithConnections}
            id={id}
            apiToken={authorization?.credentials?.api_token}
            email={authorization?.credentials?.email}
            createNewRecords={authorization?.metadata?.createNewRecords}
            syncLeads={authorization?.metadata?.syncLeads} />
        )}
        <Body>
          {isSlack ? (
            <SlackText />
          ) : (
            "Please configure each score profile you'd like to sync."
          )}
        </Body>
        {!isSlack && this.renderScores(provider)}
        <DeleteButton
          className="mt-4"
          onComplete={() => {
            this.fetchAuthorizationWithConnections();
            this.setState({ connected: false });
          }}
          text="Disconnect"
          url={`/products/${currentProductStore.id}/connection_authorizations/${id}`}
        />
      </>
    );
  };

  render() {
    const { authorization, connected, connections } = this.state;
    const {
      location: { search },
      match: {
        params: { provider: providerParam },
      },
      hasGmailConnection,
      premiumConnections,
      scoresStore,
    } = this.props;

    const provider = allProviders({
      hasGmailConnection,
      premiumConnections
    }).find(
      (i) => i.name === providerParam
    );

    // Handle the success query param. This is set after a user first
    // connects a destination. This logic should be moved to the connection
    // connection controller?
    let showSuccess = false;

    const queryParams = this.parseQueryParams(search);

    if (queryParams.success) {
      showSuccess = true;
    }

    const title = (
      <Title>
        <Link to={`/scores/${scoresStore.currentScoreId}/destinations`}>
          Connections
        </Link>
        {` / ${provider.readableName}`}
      </Title>
    );

    return (
      <>
        <PageHeader title={title} />
        {showSuccess && (
          <Notification.Success
            className="mx-12 mt-12 mb-0"
            message={`Congratulations! You are now connected with ${provider.readableName}!`}
          />
        )}
        <div className="p-8">
          <div className="bg-white border border-solid border-gray-300">
            <div className="px-8 py-4 flex items-center">
              <div
                className="h-12 w-12 mr-8 bg-contain bg-no-repeat bg-center"
                style={{ backgroundImage: `url(${provider.icon})` }}
              />
              <div>
                <Title>{provider.readableName}</Title>
                <Body>{provider.description}</Body>
              </div>
            </div>
            <div className="flex border-t border-solid border-gray-300">
              <div className="flex p-8 border-r border-solid border-gray-300">
                {provider.details}
              </div>
              <div className="flex flex-col w-3/4 p-8">
                {provider.name === 'google-oauth2' ? (
                  <GmailConnection />
                ) : connected ? (
                  this.renderConfigure(provider)
                ) : (
                  <Connect {...provider} />
                )}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
}

const Connect = ({ name, readableName }) => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  const url = `/destinations/auth/${name}`;

  return (
    <>
      <Title>Connect {readableName}</Title>
      <form action={url} method="post">
        <input name="authenticity_token" type="hidden" value={token} />
        <Button className="mt-4" variant="primary">
          Sign into {readableName}
        </Button>
      </form>
    </>
  );
};

const SlackText = () => (
  <>
    Please create Slack alerts in <Link to="/actions">Actions</Link>.
  </>
);

const WriteKeyEdit = ({ id, writeKey: value = '' }) => {
  const [writeKey, setWriteKey] = React.useState(value);
  const [save] = useMutation((body) =>
    api.put(`/app/connection_authorizations/${id}`, body)
  );

  const onChange = (event) => {
    setWriteKey(event.target.value);
    save({ metadata: { write_key: event.target.value } });
  };

  return (
    <div className="flex flex-col mb-4">
      <form>
        <label className="flex flex-col">
          <span className="font-bold my-2 text-gray-500 text-xs uppercase">
            Enter Write Key
          </span>
          <Body>
            Enter your Segment write key to send data from Sherlock to Segment.
            Learn more{' '}
            <a
              className="text-blue-600"
              target="_blank"
              href="https://segment.com/docs/connections/find-writekey/"
            >
              here
            </a>
            .
          </Body>
          <input
            className="border border-solid border-gray-300 my-1 min-w-full p-2 text-black text-base"
            onChange={onChange}
            type="text"
            value={writeKey}
          />
        </label>
      </form>
    </div>
  );
};
