require 'rails_helper'

RSpec.describe RefreshAlertWorker do
  let(:app_root) { ENV['APP_ROOT'] }

  let(:account) { create(:account) }
  let!(:subscription) { create(:subscription, account: account) }
  let(:product) { create(:product, account: account) }
  let(:score) { create(:score, name: 'My score', product: product) }
  let(:credentials) { { 'access_token' => 'foo' } }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack', credentials: credentials) }

  let!(:visited_site) { fixtures.event(:visited_site) }

  let(:segment) do
    create(
      :segment,
      product: product,
      score: score,
      scope: scope,
      name: 'Good segment',
      filter_definition: { type: 'and', operands: [{ type: 'event', event: 'visited_site' }] }
    )
  end

  let(:alert) do
    create(
      :alert,
      channel: 'slack',
      connection_authorization: connection_authorization,
      created_at: created_at.nil? ? nil : Time.at(created_at),
      delivered_at: delivered_at.nil? ? nil : Time.at(delivered_at),
      filter_type: 'segment',
      frequency: frequency,
      live: live,
      name: 'Best alert',
      product: product,
      refreshed_at: refreshed_at.nil? ? nil : Time.at(refreshed_at),
      scope: scope,
      score: score,
      segment: segment,
      slack_channel_id: '12345'
    )
  end

  let(:frequency) { 'realtime' }

  let(:refreshed_at) { nil }
  let(:delivered_at) { nil }
  let(:created_at) { nil }
  let(:live) { false }

  let(:slack_api_class) { class_double('Providers::Slack').as_stubbed_const }
  let(:slack_api) { double(:slack_api) }

  before { allow(slack_api_class).to receive(:new).with(credentials).and_return(slack_api) }

  let(:scope) { 'user' }

  let!(:user1) { fixtures.user('123', 1).profiles(score.id).traits(name: 'Foo') }
  let!(:user2) { fixtures.user('456', 2).profiles(score.id).traits(email: 'bar@gmail.com') }
  let!(:user3) { fixtures.user('789', 3).profiles(score.id) }

  let(:success_response) { mock_faraday_response(true, {ok: true}) }

  describe '#perform' do
    let(:now) { 1_500_000_000 }

    def refresh
      described_class.new.perform(alert.id)
    end

    subject do
      Timecop.freeze(Time.at(now)) { refresh }
    end

    context 'when the alert is not live' do
      it 'is a noop' do
        expect(slack_api).to_not receive(:send_message)

        subject
      end
    end

    context 'when the alert is live' do
      let(:live) { true }

      context 'when no users match the segment' do
        it 'is a noop' do
          expect(slack_api).to_not receive(:send_message)

          subject
        end

        it 'does not update the delivered_at timestamp' do
          subject

          expect(alert.reload.delivered_at).to eq nil
        end

        context 'when it is a daily summary alert' do
          let(:frequency) { 'daily' }

          it 'is a noop' do
            expect(slack_api).to_not receive(:send_message)

            subject
          end

          it 'does not update the delivered_at timestamp' do
            subject

            expect(alert.reload.delivered_at).to eq nil
          end
        end
      end

      context 'when a user matches the segment' do
        before { user1.events_all_time(visited_site: 1).calculations(score.id, score: 0.5, score_change: 0.25) }

        context 'when it is the first run' do
          it 'is a noop' do
            expect(slack_api).to_not receive(:send_message)

            subject
          end

          it 'does not update the delivered_at timestamp' do
            subject

            expect(alert.reload.delivered_at).to eq nil
          end
        end

        context 'when it is not the first run' do
          let(:refreshed_at) { now }

          context 'when the segment is user scoped' do
            before do
              expect(slack_api).to receive(:send_message).with(
                channel: '12345',
                text: "<#{app_root}/scores/#{score.id}/users/1|Foo> entered segment *Good segment* (My score)",
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#3686E6',
                    text: '*User score:* 50.0 (⬆︎25.0 vs 7d ago)',
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ].to_json
              ).and_return(success_response)
            end

            it 'sends an alert to Slack' do
              subject
            end

            it 'updates the delivered_at timestamp' do
              subject

              expect(alert.reload.delivered_at).to eq Time.at(now)
            end
          end

          context 'when the segment is account scoped' do
            let(:scope) { 'account' }

            before { fixtures.group('xyz', 23).traits(name: 'XYZ corp').users(user1).calculations(score.id, score: 0.375) }

            it 'sends an alert to Slack' do
              expect(slack_api).to receive(:send_message).with(
                channel: '12345',
                text: "<#{app_root}/scores/#{score.id}/accounts/23|XYZ corp> entered segment *Good segment* (My score)",
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#3686E6',
                    text: [
                      '*Account score:* 37.5 (⬆︎0.0 vs 7d ago)',
                      '*Active users:* 1',
                      '*Total users:* 1'
                    ].join("\n"),
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ].to_json
              ).and_return(success_response)

              subject
            end
          end

          context 'when it is a daily summary' do
            let(:now) { 1_553_680_000 } # 2019-03-27T09:46:40Z

            # mimic the user doing an event (and joining the segment) yesterday
            before do
              Timecop.freeze(Time.at(now - 1.day)) do
                user1.events_all_time(visited_site: 1)
                refresh
              end
            end

            let(:frequency) { 'daily' }

            before do
              expect(slack_api).to receive(:send_message).with(
                channel: '12345',
                text: '1 user entered segment *Good segment* (My score)',
                attachments: [
                  {
                    fallback: 'Upgrade your Slack client to use messages like these.',
                    color: '#3686E6',
                    text: "<#{app_root}/scores/#{score.id}/users/1|Foo>'s score: 50.0 (⬆︎25.0 vs 7d ago)",
                    mrkdwn: true,
                    mrkdwn_in: %w[text],
                  }
                ].to_json
              ).and_return(success_response)
            end

            it 'sends an alert to Slack' do
              subject
            end

            it 'updates the delivered_at timestamp' do
              subject

              expect(alert.reload.delivered_at).to eq Time.at(now)
            end
          end
        end
      end
    end
  end
end
