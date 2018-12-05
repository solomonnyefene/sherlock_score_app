require 'rails_helper'

RSpec.describe 'POST /webhooks/slack/action' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:slack) { Providers::Slack::API.new(payload: event, credentials: credentials) }
  let(:event) { { foo: 'bar' } }
  let(:team_id) { '123abc' }
  let(:credentials) { 'abc123' }
  let(:response_url) { 'https://www.example.com' }
  let(:command) { '/sherlock' }
  let!(:auth) do
    create(:connection_authorization, {
      credentials: credentials,
      metadata: {
        team_id: team_id
      }
    })
  end

  subject { post '/connections/webhooks/slack/action', params: params, as: :json }

  before do
    allow(Providers::Slack::API).to receive(:new).with(credentials).and_return(slack)
    allow(slack).to receive(:respond_with_url).and_return(true)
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
        team_id: team_id,
        response_url: response_url,
        callback_id: 'help_topic',
        payload: {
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
            text: 'See your top users by running `/sherlock top users`, or search for an individual user using part of their name or email by running `/sherlock user alice`.'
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
          team_id: team_id,
          response_url: response_url,
          callback_id: 'help_topic',
          payload: {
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
          team_id: team_id,
          response_url: response_url,
          callback_id: 'help_topic',
          payload: {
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
          text: 'See your top users by running `/sherlock top users`, or search for an individual user using part of their name or email by running `/sherlock user alice`.'
        })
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
