require 'rails_helper'

RSpec.describe 'POST /webhooks/slack/action' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:slack) { Providers::Slack.new(payload: slack_event, credentials: credentials) }
  let(:slack_event) { { foo: 'bar' } }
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

  let!(:event) { fixtures.event('visited site', id = 1) }

  def post_action
    post '/connections/webhooks/slack/action', params: params, as: :json
  end

  subject { post_action }

  before do
    allow(Providers::Slack).to receive(:new).with(credentials.stringify_keys).and_return(slack)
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
                },
                {
                  type: 'button',
                  name: 'topic',
                  text: 'Segments',
                  value: 'segments'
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
            text: 'See new segment entrants by running `/sherlock segments new`.'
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
                  },
                  {
                    type: 'button',
                    name: 'topic',
                    text: 'Segments',
                    value: 'segments'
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
                  },
                  {
                    type: 'button',
                    name: 'topic',
                    text: 'Segments',
                    value: 'segments'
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

    before { fixtures.profile(score.id).weights('visited site': 1) }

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

    context 'when a single user exists' do
      let(:user) { fixtures.user(email, id = 1) }

      before do
        user
          .traits(email: email)
          .profiles(score.id)
          .events_by_day({ event => -1 })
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
                text: [
                  'Score: *0.0* (0.0)',
                  'Activation rate: 0.0%',
                  'Adoption rate - ever: 0.0%',
                  "Adoption rate - last #{score.lookback} days: 100.0%",
                  'Last active: _Unknown_',
                  'Tenure: _Unknown_',
                  'Segments: _None_',
                  '',
                  '*Top activity* _(last 7 days)_',
                  ' - visited site: 1 time',
                  ''
                ].join("\n")
              }
            ]
          })
        end
      end

      context 'when the user has segments, tenure, etc.' do
        let!(:segment) { create(:segment, score: score, product: product, scope: 'user', name: 'Foobar') }

        before do
          user
            .traits(created_at: (Time.now.utc - 2.day).iso8601)
            .segment(score.id, segment.id)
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
                  text: [
                    'Score: *0.0* (0.0)',
                    'Activation rate: 0.0%',
                    'Adoption rate - ever: 0.0%',
                    "Adoption rate - last #{score.lookback} days: 100.0%",
                    'Last active: _Unknown_',
                    'Tenure: 2 days',
                    'Segments: Foobar',
                    '',
                    '*Top activity* _(last 7 days)_',
                    ' - visited site: 1 time',
                    ''
                  ].join("\n")
                }
              ]
            })
          end
        end
      end
    end

    context 'when multiple users exists' do
      before do
        fixtures
          .user('alice2@example.com', id = 2)
          .traits(email: 'alice2@example.com')
          .profiles(score.id)
          .events_by_day({ event => -1 })

        fixtures
          .user('alice3@example.com', id = 3)
          .traits(email: 'alice3@example.com')
          .profiles(score.id)
          .events_by_day({ event => -1 })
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
    let(:name) { 'watson' }
    let(:product) { create(:product) }
    let(:score) { create(:score, product: product, id: 1) }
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
        text: 'account   watson    '
      }
    end

    before { fixtures.profile(score.id).weights('visited site': 1) }

    before do
      create(:connection, {
        connection_authorization: auth,
        score: score,
        product: product,
        active: true,
        integration: 'slack'
      })
    end

    context 'when no accounts exist' do
      it 'responds with no results' do
        Sidekiq::Testing.inline! do
          subject

          expect(slack).to have_received(:respond_with_url).with(response_url, {
            text: 'No results.'
          })
        end
      end
    end

    context 'when there are active users' do
      let!(:user1) { fixtures.user('123', id = 1).profiles(score.id) }
      let!(:user2) { fixtures.user('456', id = 2).profiles(score.id) }
      let!(:user3) { fixtures.user('789', id = 3).profiles(score.id) }

      let!(:group1) { fixtures.group('11', id = 4).users(user1, user2) }
      let!(:group2) { fixtures.group('22', id = 5).users(user3) }

      before do
        fixtures
          .profile(score.id)
          .weights({
            'visited site' => 10
          })

        user1
          .calculations(score.id, raw_score: 900, score: 0.125, score_yesterday: 0.0, score_last_period: 0.375, score_change: 0.125)
          .events_by_day({
            'visited site' => [0, -1, -2, -3, -90]
          })

        user2
          .calculations(score.id, raw_score: 1200, score: 0.25, score_yesterday: 0.125, score_last_period: 0.25, score_change: -0.125)
          .events_by_day({
            'visited site' => -3
          })

        user3
          .calculations(score.id, raw_score: 1200, score: 0.75, score_yesterday: 0.25, score_last_period: 0.0, score_change: 0.5)
          .events_by_day({
            'visited site' => -1
          })

        group1.calculations(score.id, score: 0.1875, score_change: 0.0625)
        group2.calculations(score.id, score: 0.75, score_change: 0.5)
      end

      context 'when one account matches the input query' do
        before { group1.traits(name: 'Watson Media LTD') }

        it 'responds with the detail view' do
          Sidekiq::Testing.inline! do
            subject

            expect(slack).to have_received(:respond_with_url).with(response_url, {
              text: 'Ultimately the truth will reveal itself. I believe this is the result for which you search:',
              attachments: [
                {
                  fallback: 'Upgrade your Slack client to use messages like these.',
                  color: '#E3E4E6',
                  title: 'Watson Media LTD',
                  text: [
                    'Score: *18.8* (+6.3)',
                    'Activation rate: 0.0%',
                    'Adoption rate - ever: 0.0%',
                    "Adoption rate - last #{score.lookback} days: 100.0%",
                    'Last active: _Unknown_',
                    'Tenure: _Unknown_',
                    'Segments: _None_',
                    '',
                    '*Top users*',
                    '<http://localhost:3000/scores/1/users/2|456> *25.0* (-12.5)',
                    '<http://localhost:3000/scores/1/users/1|123> *12.5* (+12.5)',
                    '',
                    '',
                    '*Top activity* _(last 7 days)_',
                    ' - visited site: 4 times',
                    ''
                  ].join("\n"),
                  mrkdwn: true,
                  mrkdwn_in: ['text']
                }
              ]
            })
          end
        end

        context 'when the account has segments, tenure, etc.' do
          let!(:segment) { create(:segment, score: score, product: product, scope: 'account', name: 'Foobar') }

          before do
            group1
              .traits(created_at: (Time.now.utc - 2.day).iso8601)
              .segment(score.id, segment.id)
          end

          it 'responds with the detail view' do
            Sidekiq::Testing.inline! do
              subject

              expect(slack).to have_received(:respond_with_url).with(response_url, {
                text: 'Ultimately the truth will reveal itself. I believe this is the result for which you search:',
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#E3E4E6',
                    title: 'Watson Media LTD',
                    text: [
                      'Score: *18.8* (+6.3)',
                      'Activation rate: 0.0%',
                      'Adoption rate - ever: 0.0%',
                      "Adoption rate - last #{score.lookback} days: 100.0%",
                      'Last active: _Unknown_',
                      'Tenure: 2 days',
                      'Segments: Foobar',
                      '',
                      '*Top users*',
                      '<http://localhost:3000/scores/1/users/2|456> *25.0* (-12.5)',
                      '<http://localhost:3000/scores/1/users/1|123> *12.5* (+12.5)',
                      '',
                      '',
                      '*Top activity* _(last 7 days)_',
                      ' - visited site: 4 times',
                      ''
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: ['text']
                  }
                ]
              })
            end
          end
        end

        context 'when multiple accounts match the input query' do
          before do
            group1.traits(name: 'Watson Media LTD')
            group2.traits(name: 'Watson Inc.')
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
                    text: [
                      '*Account | Score | Change*',
                      '<http://localhost:3000/scores/1/accounts/5|Watson Inc.> *75.0* (+50.0)',
                      '<http://localhost:3000/scores/1/accounts/4|Watson Media LTD> *18.8* (+6.3)',
                      '_To see more about an individual account, simply use `/sherlock account account-name`._'
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: ['text']
                  }
                ]
              })
            end
          end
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
          text: 'See new segment entrants by running `/sherlock segments new`.'
        })
      end
    end
  end

  context 'when a `/sherlock segments new` command is sent' do
    let(:scope) { 'user' }
    let!(:segment) { create(:segment, score: score, product: product, scope: scope) }
    let(:product) { create(:product, timezone: timezone) }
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

    before do
      create(:connection, {
        connection_authorization: auth,
        score: score,
        product: product,
        active: true,
        integration: 'slack'
      })
    end

    let!(:user1) do
      fixtures
        .user('alice@example.com', id = 1)
        .traits(email: 'alice@example.com')
        .profiles(score.id)
        .calculations(score.id, score: 0.75, score_yesterday: 0.5, score_change: 0.25)
    end

    let!(:user2) do
      fixtures
        .user('bob@example.com', id = 2)
        .traits(name: 'Bob Foobar')
        .profiles(score.id)
        .calculations(score.id, score: 0.5, score_yesterday: 0.125, score_change: 0.375)
    end

    let!(:group1) do
      fixtures
        .group('acme', id = 10)
        .traits(name: 'ACME Inc.')
        .users(user1, user2)
        .calculations(score.id, score: 0.625, score_change: 0.3125)
    end

    let(:timezone) { 'US/Pacific' }
    let(:now) { '2018-01-17T08:23:45-08:00'}

    # bounding timestamps for yesterday (Jan 16th) in PST are [1516089600, 1516176000)
    let(:start_of_yesterday) { 1516089600 }
    let(:end_of_yesterday) { 1516176000 }

    subject do
      Timecop.freeze(now) { post_action }
    end

    context 'when no segment is specified' do
      let(:params) do
        {
          team_id: team_id,
          response_url: response_url,
          command: command,
          text: "segments new    "
        }
      end

      shared_examples_for :no_new_entrants do
        it 'responds with "No new entrants."' do
          Sidekiq::Testing.inline! do
            subject

            expect(slack).to have_received(:respond_with_url).with(response_url, {
              text: 'No new entrants.',
            })
          end
        end
      end

      context 'when there is a user segment' do
        let(:history) { [] }

        before { fixtures.insert(:user_segment_history, *history) }

        shared_examples_for :new_user_entrants do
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

        context 'when there are new entrants' do
          context 'when there is an entry fully inside the day boundary' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday,
                  end_timestamp: start_of_yesterday + 600,
                  event: :entry,
                  user_id: 1
                }
              ]
            end

            it_behaves_like :new_user_entrants
          end

          context 'when there is an entry outside the day boundary but within the allowed leeway' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday - 600,
                  end_timestamp: start_of_yesterday + 600,
                  event: :entry,
                  user_id: 1
                }
              ]
            end

            it_behaves_like :new_user_entrants
          end
        end

        context 'when there are no new entrants' do
          context 'because there is no history' do
            it_behaves_like :no_new_entrants
          end

          context 'because there is no history yesterday' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday - 3600,
                  end_timestamp: start_of_yesterday,
                  event: :entry,
                  user_id: 1
                }
              ]
            end

            it_behaves_like :no_new_entrants
          end

          context 'because there are only exits yesterday' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday + 600,
                  end_timestamp: start_of_yesterday + 1200,
                  event: :exit,
                  user_id: 1
                }
              ]
            end

            it_behaves_like :no_new_entrants
          end

          context 'because entries/exits yesterday cancel each other out' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday,
                  end_timestamp: start_of_yesterday + 600,
                  event: :entry,
                  user_id: 1
                },
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday + 600,
                  end_timestamp: start_of_yesterday + 1200,
                  event: :exit,
                  user_id: 1
                }
              ]
            end

            it_behaves_like :no_new_entrants
          end
        end
      end

      context 'when there is an account segment' do
        let(:scope) {'account'}

        let(:history) { [] }

        before { fixtures.insert(:group_segment_history, *history) }

        shared_examples_for :new_group_entrants do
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
                            options: []
                          },
                          {
                            text: 'Account segments',
                            options: [
                              {
                                text: segment.name,
                                value: segment.id,
                              }
                            ]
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

        context 'when there are new entrants' do
          context 'when there is an entry fully inside the day boundary' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday,
                  end_timestamp: start_of_yesterday + 600,
                  event: :entry,
                  group_id: 1
                }
              ]
            end

            it_behaves_like :new_group_entrants
          end

          context 'when there is an entry outside the day boundary but within the allowed leeway' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday - 600,
                  end_timestamp: start_of_yesterday + 600,
                  event: :entry,
                  group_id: 1
                }
              ]
            end

            it_behaves_like :new_group_entrants
          end
        end

        context 'when there are no new entrants' do
          context 'because there is no history' do
            it_behaves_like :no_new_entrants
          end

          context 'because there is no history yesterday' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday - 3600,
                  end_timestamp: start_of_yesterday,
                  event: :entry,
                  group_id: 1
                }
              ]
            end

            it_behaves_like :no_new_entrants
          end

          context 'because there are only exits yesterday' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday + 600,
                  end_timestamp: start_of_yesterday + 1200,
                  event: :exit,
                  group_id: 1
                }
              ]
            end

            it_behaves_like :no_new_entrants
          end

          context 'because entries/exits yesterday cancel each other out' do
            let(:history) do
              [
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday,
                  end_timestamp: start_of_yesterday + 600,
                  event: :entry,
                  group_id: 1
                },
                {
                  profile_id: score.id,
                  segment_id: segment.id,
                  start_timestamp: start_of_yesterday + 600,
                  end_timestamp: start_of_yesterday + 1200,
                  event: :exit,
                  group_id: 1
                }
              ]
            end

            it_behaves_like :no_new_entrants
          end
        end
      end
    end

    context 'when a segment is specified' do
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

      context 'when it is a user segment' do
        context 'where there are no new entrants' do
          it 'responds with no results' do
            Sidekiq::Testing.inline! do
              subject

              expect(slack).to have_received(:respond_with_url).with(response_url, {
                text: 'No results.'
              })
            end
          end
        end

        context 'when there are new entrants' do
          before do
            fixtures.insert(:user_segment_history,
              {
                profile_id: score.id,
                segment_id: segment.id,
                start_timestamp: start_of_yesterday,
                end_timestamp: start_of_yesterday + 600,
                event: :entry,
                user_id: 1
              },
              {
                profile_id: score.id,
                segment_id: segment.id,
                start_timestamp: start_of_yesterday + 600,
                end_timestamp: start_of_yesterday + 1200,
                event: :entry,
                user_id: 2
              }
            )
          end

          it 'responds with results' do
            Sidekiq::Testing.inline! do
              subject

              expect(slack).to have_received(:respond_with_url).with(response_url, {
                text: '2 new users entered the ‘My Custom Segment’ segment yesterday',
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#E3E4E6',
                    mrkdwn: true,
                    mrkdwn_in: ['text'],
                    text: [
                      '*User | Score | Change*',
                      "<http://localhost:3000/scores/#{score.id}/users/1|alice@example.com> *75.0* (+25.0)",
                      "<http://localhost:3000/scores/#{score.id}/users/2|bob@example.com> *50.0* (+37.5)"
                    ].join("\n")
                  },
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#E3E4E6',
                    callback_id: 'segment_entrants_index',
                    attachment_type: 'default',
                    text: 'Want to see new users and accounts in other segments?',
                    mrkdwn: true,
                    mrkdwn_in: ['text'],
                    actions: [
                      {
                        name: 'list',
                        text: 'List by segment',
                        type: 'button',
                        value: score.id.to_s
                      }
                    ]
                  }
                ]
              })
            end
          end
        end
      end

      context 'when it is an account segment' do
        let(:scope) { 'account' }

        context 'where there are no new entrants' do
          it 'responds with no results' do
            Sidekiq::Testing.inline! do
              subject

              expect(slack).to have_received(:respond_with_url).with(response_url, {
                text: 'No results.'
              })
            end
          end
        end

        context 'when there are new entrants' do
          before do
            fixtures.insert(:group_segment_history,
              {
                profile_id: score.id,
                segment_id: segment.id,
                start_timestamp: start_of_yesterday,
                end_timestamp: start_of_yesterday + 600,
                event: :entry,
                group_id: 10
              }
            )
          end

          it 'responds with results' do
            Sidekiq::Testing.inline! do
              subject

              expect(slack).to have_received(:respond_with_url).with(response_url, {
                text: '1 new account entered the ‘My Custom Segment’ segment yesterday',
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#E3E4E6',
                    mrkdwn: true,
                    mrkdwn_in: ['text'],
                    text: [
                      '*Account | Score | Change*',
                      "<http://localhost:3000/scores/#{score.id}/accounts/10|ACME Inc.> *62.5* (+31.3)"
                    ].join("\n")
                  },
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#E3E4E6',
                    callback_id: 'segment_entrants_index',
                    attachment_type: 'default',
                    text: 'Want to see new users and accounts in other segments?',
                    mrkdwn: true,
                    mrkdwn_in: ['text'],
                    actions: [
                      {
                        name: 'list',
                        text: 'List by segment',
                        type: 'button',
                        value: score.id.to_s
                      }
                    ]
                  }
                ]
              })
            end
          end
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
                },
                {
                  type: 'button',
                  name: 'topic',
                  text: 'Segments',
                  value: 'segments'
                }
              ]
            }
          ]
        })
      end
    end
  end
end
