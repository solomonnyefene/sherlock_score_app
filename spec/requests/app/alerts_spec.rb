require 'rails_helper'

RSpec.describe 'AlertsController' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }

  let(:app_root) { ENV['APP_ROOT'] }

  let!(:visited_site) { fixtures.event('visited site', 1) }
  let!(:ran_report) { fixtures.event('ran report', 2) }

  let!(:user) { create(:user, :registered) }
  let(:product) { user.products.first }
  let(:score) { create(:score, name: 'My score', product: product) }
  let(:segment) { create(:segment, product: product, score: score, scope: scope) }
  let(:activation) { create(:activation, score: score) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack') }

  let(:prefix) { "/app/products/#{product.id}" }

  let!(:alert) do
    create(
      :alert,
      connection_authorization: connection_authorization,
      custom_filter: {
        type: 'and',
        operands: [
          {
            type: 'event',
            event: 'visited site'
          }
        ]
      },
      delivered_at: Time.now,
      filter_type: 'segment',
      name: 'My Alert',
      product: product,
      refreshed_at: Time.now,
      scope: scope,
      score: score,
      segment: segment,
      slack_channel_id: '12345'
    )
  end

  let(:scope) { 'user' }

  context 'when signed in' do
    before { sign_in(user) }

    context 'index' do
      it 'renders' do
        get "#{prefix}/alerts"

        expect(response.status).to eq 200
        expect(json).to_not be_empty
        expect(json[0]).to eq(
          activation_filter: nil,
          activation_id: nil,
          channel: 'slack',
          connection_authorization_id: connection_authorization.id,
          custom_filter: {
            type: 'and',
            operands: [
              {
                type: 'event',
                event: 'visited site'
              }
            ]
          },
          display_traits: nil,
          filter_type: 'segment',
          frequency: 'realtime',
          id: alert.id,
          live: false,
          name: 'My Alert',
          new_user_action: alert.new_user_action,
          product_id: product.id,
          scope: 'user',
          score_filter: nil,
          score_id: score.id,
          segment_id: segment.id,
          slack_channel_id: '12345'
        )
      end
    end

    context 'read' do
      it 'renders' do
        get "#{prefix}/alerts/#{alert.id}"

        expect(response.status).to eq 200
        expect(json).to eq(
          activation_filter: nil,
          activation_id: nil,
          channel: 'slack',
          connection_authorization_id: connection_authorization.id,
          custom_filter: {
            type: 'and',
            operands: [
              {
                type: 'event',
                event: 'visited site'
              }
            ]
          },
          display_traits: nil,
          filter_type: 'segment',
          frequency: 'realtime',
          id: alert.id,
          live: false,
          name: 'My Alert',
          new_user_action: alert.new_user_action,
          product_id: product.id,
          scope: 'user',
          score_filter: nil,
          score_id: score.id,
          segment_id: segment.id,
          slack_channel_id: '12345'
        )
      end
    end

    context 'create' do
      let(:params) do
        {
          channel: 'slack',
          connection_authorization_id: connection_authorization.id,
          filter_type: 'segment',
          frequency: 'realtime',
          name: 'Best alert',
          scope: 'user',
          score_id: score.id,
          segment_id: segment.id,
          slack_channel_id: '12345'
        }
      end

      it 'renders' do
        post "#{prefix}/alerts", params: params

        expect(response.status).to eq 200

        alert = Alert.find_by(id: json[:id])

        expect(alert).to_not be_nil
        expect(alert.name).to eq 'Best alert'
        expect(alert.reload.refreshed_at).to be_nil
        expect(alert.reload.delivered_at).to be_nil
      end

      context 'when there is a scope mismatch' do
        it 'is a bad request' do
          post "#{prefix}/alerts", params: params.merge(scope: 'account')

          expect(response.status).to eq 400
          expect(json).to eq(status: 400, messages: ['Scope does not match segment scope'])
        end
      end
    end

    context 'update' do
      it 'renders' do
        put "#{prefix}/alerts/#{alert.id}", params: { name: 'Cool alert', live: true, display_traits: %w[score activation_rate] }

        expect(response.status).to eq 200
        expect(alert.reload.name).to eq 'Cool alert'
        expect(alert.reload.live).to be true
        expect(alert.reload.refreshed_at).to be_nil
        expect(alert.reload.delivered_at).to_not be_nil
        expect(alert.reload.display_traits).to eq %w[score activation_rate]

        # not updated:
        expect(alert.reload.custom_filter&.deep_symbolize_keys).to eq(
          type: 'and',
          operands: [{ type: 'event', event: 'visited site' }]
        )
      end

      context 'when updating a filter definition' do
        before do
          put "#{prefix}/alerts/#{alert.id}", params: { name: 'Cool alert', custom_filter: filter }
        end

        context 'when the filter is valid' do
          let(:filter) do
            { type: 'and', operands: [{ type: 'event', event: 'ran report' }] }
          end

          it 'works' do
            expect(response.status).to eq 200
            expect(alert.reload.custom_filter&.deep_symbolize_keys).to eq filter
          end
        end

        context 'when the filter is nil' do
          let(:filter) { nil }

          it 'removes the custom filter' do
            expect(response.status).to eq 200
            expect(alert.reload.custom_filter).to be_nil
          end
        end

        context 'when the filter is invalid' do
          let(:filter) do
            { type: 'event', event: 'ran report' }
          end

          it 'fails' do
            expect(response.status).to eq 400
            expect(json).to eq(status: 400, messages: ['Custom filter is invalid: root node must be a logical operator (and/or)'])
            expect(alert.reload.name).to eq 'My Alert'
          end
        end
      end
    end

    context 'delete' do
      it 'renders' do
        delete "#{prefix}/alerts/#{alert.id}"

        expect(response.status).to eq 200
        expect { alert.reload }.to raise_error ActiveRecord::RecordNotFound
      end
    end

    context 'preview' do
      let(:default_params) do
        {
          channel: 'slack',
          connection_authorization_id: connection_authorization.id,
          filter_type: 'segment',
          frequency: 'realtime',
          name: 'Best alert',
          scope: scope,
          score_id: score.id,
          segment_id: segment.id,
          slack_channel_id: '12345'
        }
      end

      before { post "#{prefix}/alerts/preview", params: params }

      context 'when the alert is user-scoped' do
        let(:params) { default_params.merge(display_traits: %w[score email group_name segments]) }
        let(:scope) { 'user' }

        it 'renders successfully' do
          expect(response.status).to eq 200
        end

        it 'renders formatted message' do
          expect(json).to eq(
            message: {
              text: "<#{app_root}/scores/#{score.id}/users/1|Example user 1> entered segment *My Custom Segment* (My score)",
              attachments: [
                {
                  fallback: 'Upgrade your Slack client to use messages like these.',
                  color: '#3686E6',
                  text: [
                    '*User score:* 23.5 (⬆︎11.1 vs 7d ago)',
                    '*Email address:* abc@example.com',
                    "*Account name:* <#{app_root}/scores/#{score.id}/accounts/2|Example account>",
                    "*Segments:* My Custom Segment"
                  ].join("\n"),
                  mrkdwn: true,
                  mrkdwn_in: %w[text]
                }
              ]
            }
          )
        end
      end

      context 'when the alert is account-scoped' do
        let(:params) { default_params }
        let(:scope) { 'account' }

        it 'renders successfully' do
          expect(response.status).to eq 200
        end

        it 'renders a formatted message' do
          expect(json).to eq(
            message: {
              text: "<#{app_root}/scores/#{score.id}/accounts/1|Example account 1> entered segment *My Custom Segment* (My score)",
              attachments: [
                {
                  fallback: 'Upgrade your Slack client to use messages like these.',
                  color: '#3686E6',
                  text: [
                    '*Account score:* 23.5 (⬆︎11.1 vs 7d ago)',
                    '*Active users:* 3',
                    '*Total users:* 5',
                  ].join("\n"),
                  mrkdwn: true,
                  mrkdwn_in: %w[text]
                }
              ]
            }
          )
        end
      end
    end
  end

  context 'when not signed in' do
    context 'index' do
      it 'renders an error' do
        get "#{prefix}/alerts"

        expect(response.status).to eq 401
      end
    end
  end
end
