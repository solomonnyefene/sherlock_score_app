require 'rails_helper'

RSpec.describe 'POST /webhooks/slack/action' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:slack) { Providers::Slack::API.new(payload: event, credentials: credentials) }
  let(:event) { { foo: 'bar' } }
  let(:team_id) { '123abc' }
  let(:credentials) { { access_token: 'abc123' } }
  let(:response_url) { 'https://www.example.com' }
  let(:command) { '/sherlock' }
  let(:success) { double(:response, success?: true) }
  let!(:auth) do
    create(:connection_authorization, {
      integration: 'slack',
      credentials: credentials,
      metadata: {
        team_id: team_id
      }
    })
  end

  subject { post '/connections/webhooks/slack/action', params: params, as: :json }

  before do
    allow(Providers::Slack::API).to receive(:new).with(credentials.stringify_keys).and_return(slack)
    allow(slack).to receive(:respond_with_url).and_return(success)

    stub_request(:post, 'https://api.segment.io/v1/batch')
  end

  context 'when a `/sherlock` command is sent' do
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command
      }
    end

    it 'responds with the help topics template' do
      Sidekiq::Testing.inline! do
        subject

        expect(slack).to have_received(:respond_with_url).with(response_url, {
          text: 'Hello! What would you like to look up?',
          attachments: [
            {
              text: '',
              fallback: 'Upgrade your Slack client to use messages like these.',
              callback_id: 'help_topic',
              color: '#3AA3E3',
              attachment_type: 'default',
              actions: [
                {
                  type: 'button',
                  name: 'topic',
                  text: 'Users',
                  value: 'users'
                },
                {
                  type: 'button',
                  name: 'topic',
                  text: 'Accounts',
                  value: 'accounts'
                }
              ]
            }
          ]
        })
      end
    end
  end

  context 'after receiving the "help topics" message' do
    let(:params) do
      {
        payload: {
          response_url: response_url,
          callback_id: 'help_topic',
          team: {
            id: team_id
          },
          actions: [
            {
              type: 'button',
              name: 'topic',
              value: value
            }
          ]
        }.to_json
      }
    end

    context 'when the "users" button is clicked' do
      let(:value) { 'users' }

      it 'responds with the user slash commands' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'See your top users by running `/sherlock top users`, or search for an individual user using part of their name or email by running `/sherlock user irene`.'
          })
        end
      end
    end

    context 'when the "accounts" button is clicked' do
      let(:value) { 'accounts' }

      it 'responds with the account slash commands' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'See your top accounts by running `/sherlock top accounts`, or search for an individual account using part of their account name by running `/sherlock account watson media ltd`.'
          })
        end
      end
    end

    context 'when the "segments" button is clicked' do
      let(:value) { 'segments' }

      it 'responds with the segment slash commands' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: ''
          })
        end
      end
    end

    context 'when no action is provided' do
      let(:params) do
        {
          payload: {
            response_url: response_url,
            callback_id: 'help_topic',
            team: {
              id: team_id
            },
            actions: []
          }.to_json
        }
      end

      it 'responds with the base help prompt' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'Hello! What would you like to look up?',
            attachments: [
              {
                text: '',
                fallback: 'Upgrade your Slack client to use messages like these.',
                callback_id: 'help_topic',
                color: '#3AA3E3',
                attachment_type: 'default',
                actions: [
                  {
                    type: 'button',
                    name: 'topic',
                    text: 'Users',
                    value: 'users'
                  },
                  {
                    type: 'button',
                    name: 'topic',
                    text: 'Accounts',
                    value: 'accounts'
                  }
                ]
              }
            ]
          })
        end
      end
    end

    context 'when an unknown action is provided' do
      let(:params) do
        {
          payload: {
            response_url: response_url,
            callback_id: 'help_topic',
            team: {
              id: team_id
            },
            actions: [
              {
                type: 'button',
                name: 'topic',
                text: 'foo',
                value: 'bar'
              }
            ]
          }.to_json
        }
      end

      it 'responds with the base help prompt' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'Hello! What would you like to look up?',
            attachments: [
              {
                text: '',
                fallback: 'Upgrade your Slack client to use messages like these.',
                callback_id: 'help_topic',
                color: '#3AA3E3',
                attachment_type: 'default',
                actions: [
                  {
                    type: 'button',
                    name: 'topic',
                    text: 'Users',
                    value: 'users'
                  },
                  {
                    type: 'button',
                    name: 'topic',
                    text: 'Accounts',
                    value: 'accounts'
                  }
                ]
              }
            ]
          })
        end
      end
    end
  end

  context 'when an empty `/sherlock user` command is sent' do
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command,
        text: 'user   '
      }
    end

    it 'responds with the user help topic template' do
      Sidekiq::Testing.inline! do
        subject

        expect(slack).to have_received(:respond_with_url).with(response_url, {
          text: 'See your top users by running `/sherlock top users`, or search for an individual user using part of their name or email by running `/sherlock user irene`.'
        })
      end
    end
  end

  context 'when a `/sherlock user query` command is sent' do
    let(:email) { 'alice@example.com' }
    let(:event) { seed_event(id: 1, name: 'visited site') }
    let(:product) { create(:product) }
    let(:score) { create(:score, product: product) }
    let!(:auth) do
      create(:connection_authorization, {
        integration: 'slack',
        product: product,
        credentials: credentials,
        metadata: {
          team_id: team_id
        }
      })
    end
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command,
        text: "user alice    "
      }
    end

    before do
      Timecop.freeze('2018-12-07T00:00:00Z')
      create(:connection, {
        connection_authorization: auth,
        score: score,
        product: product,
        active: true,
        integration: 'slack'
      })
    end

    after { Timecop.return }

    context 'when no users exist' do
      it 'responds with no results' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'No results.'
          })
        end
      end
    end

    context 'when a single user exists' do
      before do
        seed_active_user(
          id: 1,
          email_id: 1,
          email: email,
          profile_id: score.id,
          event_id: 1
        )
      end

      it 'responds with the user card' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: "Ultimately the truth will reveal itself. I believe this is the result for which you search:",
            attachments: [
              {

                fallback: 'Upgrade your Slack client to use messages like these.',
                color: '#E3E4E6',
                mrkdwn: true,
                mrkdwn_in: ['text'],
                title: email,
                thumb_url: 'https://www.gravatar.com/avatar/c160f8cc69a4f0bf2b0362752353d060',
                text: "Score: *0.0* (0.0)\n\nSegments: No segments.\nTenure: Unknown ¯\\_(ツ)_/¯\nLast active: Unknown ¯\\_(ツ)_/¯\n\n*Activity* _(last 7 days)_\n - visited site: 1 time\n"
              }
            ]
          })
        end
      end
    end

    context 'when multiple users exists' do
      before do
        seed_active_user(
          id: 2,
          email_id: 1,
          email: 'alice2@example.com',
          profile_id: score.id,
          event_id: 1
        )
        seed_active_user(
          id: 3,
          email_id: 1,
          email: 'alice3@example.com',
          profile_id: score.id,
          event_id: 1
        )
      end

      it 'responds with the list view' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'Alas! Our search has proven fruitful. I have discovered 2 results:',
            attachments: [
              {
                fallback: 'Upgrade your Slack client to use messages like these.',
                color: '#E3E4E6',
                text: "*User | Score | Change*\n<http://localhost:3000/scores/#{score.id}/users/2|alice2@example.com> *0.0* (0.0)\n<http://localhost:3000/scores/#{score.id}/users/3|alice3@example.com> *0.0* (0.0)\n_To see more about an individual user, simply use `/sherlock user email`._",
                mrkdwn: true,
                mrkdwn_in: ['text'],
              }
            ]
          })
        end
      end
    end
  end

  context 'when an empty `/sherlock account` command is sent' do
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command,
        text: 'account   '
      }
    end

    it 'responds with the account help topic template' do
      Sidekiq::Testing.inline! do
        subject

        expect(slack).to have_received(:respond_with_url).with(response_url, {
          text: 'See your top accounts by running `/sherlock top accounts`, or search for an individual account using part of their account name by running `/sherlock account watson media ltd`.'
        })
      end
    end
  end

  context 'when a `/sherlock account query` command is sent' do
    let(:name) { 'watson media ltd' }
    let(:event) { seed_event(id: 1, name: 'visited site') }
    let(:product) { create(:product) }
    let(:score) { create(:score, product: product) }
    let!(:auth) do
      create(:connection_authorization, {
        integration: 'slack',
        product: product,
        credentials: credentials,
        metadata: {
          team_id: team_id
        }
      })
    end
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command,
        text: 'user watson media ltd    '
      }
    end

    before do
      Timecop.freeze('2018-12-07T00:00:00Z')
      create(:connection, {
        connection_authorization: auth,
        score: score,
        product: product,
        active: true,
        integration: 'slack'
      })
    end

    after { Timecop.return }

    context 'when no accounts exists' do
      it 'responds with no results' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'No results.'
          })
        end
      end
    end

    xcontext 'when multiple accounts exists' do
      it 'responds with the list view' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: ''
          })
        end
      end
    end
  end

  context 'when an empty `/sherlock segment` command is sent' do
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command,
        text: 'segment   '
      }
    end

    it 'responds with the segment help topic template' do
      Sidekiq::Testing.inline! do
        subject

        expect(slack).to have_received(:respond_with_url).with(response_url, {
          text: ''
        })
      end
    end
  end

  context 'when a `/sherlock segments new` command is sent' do
    let!(:event) { seed_event(id: 1, name: 'visited site') }
    let!(:segment) { create(:segment, score: score, product: product) }
    let(:product) { create(:product) }
    let(:score) { create(:score, product: product) }
    let(:auth) do
      create(:connection_authorization, {
        integration: 'slack',
        product: product,
        credentials: credentials,
        metadata: {
          team_id: team_id
        }
      })
    end
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url,
        command: command,
        text: "segments new    "
      }
    end

    before do
      create(:connection, {
        connection_authorization: auth,
        score: score,
        product: product,
        active: true,
        integration: 'slack'
      })
    end

    context 'when there are new entrants' do
      before do
        seed_active_user(
          id: 1,
          email_id: 1,
          email: 'alice@example.com',
          profile_id: score.id,
          event_id: 1
        )
        seed(
          table: 'segment_current_users',
          columns: %w[segment_id user_id profile_id],
          values: [segment.id, 1, score.id]
        )
      end

      it 'responds with results' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'Select a segment to see new entrants:',
            attachments: [
              {
                fallback: 'Upgrade your Slack client to use messages like these.',
                color: '#E3E4E6',
                attachment_type: 'default',
                callback_id: 'segment_entrants_show',
                actions: [
                  {
                    name: 'segment_list',
                    text: 'Select a segment',
                    type: 'select',
                    option_groups: [
                      {
                        text: 'User segments',
                        options: [
                          {
                            text: segment.name,
                            value: segment.id,
                          }
                        ]
                      },
                      {
                        text: 'Account segments',
                        options: []
                      }
                    ]
                  }
                ]
              }
            ]
          })
        end
      end
    end

    context 'when there are no new entrants' do
      it 'responds with "No new entrants today."' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'No new entrants today.',
          })
        end
      end
    end
  end

  context 'when a user selects a segment from a `/sherlock segments new` command' do
    let!(:event) { seed_event(id: 1, name: 'visited site') }
    let(:segment) { create(:segment, score: score, product: product) }
    let(:product) { create(:product) }
    let(:score) { create(:score, product: product) }
    let(:auth) do
      create(:connection_authorization, {
        integration: 'slack',
        product: product,
        credentials: credentials,
        metadata: {
          team_id: team_id
        }
      })
    end
    let(:params) do
      {
        payload: {
          response_url: response_url,
          callback_id: 'segment_entrants_show',
          team: {
            id: team_id
          },
          actions: [
            {
              type: 'select',
              selected_options: [
                { value: segment.id.to_s }
              ]
            }
          ]
        }.to_json
      }
    end

    before do
      create(:connection, {
        connection_authorization: auth,
        score: score,
        product: product,
        active: true,
        integration: 'slack'
      })
    end

    context 'when no users exist' do
      it 'responds with no results' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'No results.'
          })
        end
      end
    end

    context 'when users exist' do
      before do
        seed_active_user(
          id: 1,
          email_id: 1,
          email: 'foo@example.com',
          profile_id: score.id,
          event_id: 1
        )
        seed(
          table: 'segment_current_users',
          columns: %w[segment_id user_id profile_id],
          values: [segment.id, 1, score.id]
        )
      end

      it 'responds with results' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'There is 1 new user in My Custom Segment today',
            attachments: [
              {
                fallback: 'Upgrade your Slack client to use messages like these.',
                color: '#E3E4E6',
                mrkdwn: true,
                mrkdwn_in: ['text'],
                text: "*User | Score | Change*\n<http://localhost:3000/scores/#{score.id}/users/1|foo@example.com> *0.0* (0.0)"
              }
            ]
          })
        end
      end
    end
  end

  context 'when an empty request is sent' do
    let(:params) do
      {
        team_id: team_id,
        response_url: response_url
      }
    end

    it 'responds with the help topics template' do
      Sidekiq::Testing.inline! do
        subject

        expect(slack).to have_received(:respond_with_url).with(response_url, {
          text: 'Hello! What would you like to look up?',
          attachments: [
            {
              text: '',
              fallback: 'Upgrade your Slack client to use messages like these.',
              callback_id: 'help_topic',
              color: '#3AA3E3',
              attachment_type: 'default',
              actions: [
                {
                  type: 'button',
                  name: 'topic',
                  text: 'Users',
                  value: 'users'
                },
                {
                  type: 'button',
                  name: 'topic',
                  text: 'Accounts',
                  value: 'accounts'
                }
              ]
            }
          ]
        })
      end
    end
  end
end
