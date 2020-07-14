# frozen_string_literal: true

require 'rails_helper'

RSpec.describe Alerts::Query do
  let!(:target) do
    create :target,
           alert: alert,
           connection_authorization: connection_authorization
  end
  let(:alert) { create :alert, alert_params }
  let(:alert_params) { default_alert_params }
  let(:connection_authorization) do
    create :connection_authorization, product: product, integration: 'slack'
  end
  let(:default_alert_params) do
    {
      custom_filter: {
        operands: [{ type: 'event', event: 'visited_site' }],
        type: 'and'
      },
      filter_type: 'custom',
      frequency: 'realtime',
      product: product,
      scope: scope,
      score: score
    }
  end
  let(:product) { create :product }
  let(:profile) { fixtures.profile(score.id) }
  let(:query) { described_class.new(alert: alert, ids: subject_ids) }
  let(:score) { create :score, product: product }
  let(:segment) { create :segment, product: product, score: score }
  let(:subject_ids) { [1] }

  describe '#run' do
    subject { query.run }

    describe 'with a user scoped alert' do
      let(:scope) { 'user' }

      describe 'when there are no users matching' do
        let(:subject_ids) { [] }

        it { should be_empty }
      end

      describe 'when a user matches the alert' do
        let!(:custom_trait) { user.traits(hubspot_id: 1, hubspot_owner_id: 1) }
        let!(:user) { fixtures.user('1', 1).profiles(profile) }

        it 'sends 1 alert' do
          should eq [{
            display_name: '1',
            email: nil,
            group_name: nil,
            group_url: nil,
            hubspot_id: "1",
            hubspot_owner_id: "1",
            id: 1,
            owner_email: nil,
            score: nil,
            score_change: nil,
            tracking_id: '1',
            url: "https://app.sherlockscore.com/scores/#{score.id}/users/1"
          }]
        end

        describe 'and has a custom trait' do
          let!(:custom_trait) { user.traits(foo: 1) }
          let!(:trait) { fixtures.user_trait('foo') }
          let(:alert_params) do
            default_alert_params.merge(display_traits: ["user_trait_#{trait.id}"])
          end

          it 'includes the custom trait in the response' do
            expect(subject.first).to match(hash_including(foo: '1'))
          end
        end

        describe 'and defines a Hubspot trait in display traits' do
          let!(:trait) { fixtures.user_trait('hubspot_owner_id') }

          let(:alert_params) do
            default_alert_params.merge(display_traits: ["user_trait_#{trait.id}"])
          end

          it 'removes the duplicate trait in the response' do
            expect(subject.first).to match(hash_including(hubspot_owner_id: '1'))
          end
        end
      end

      describe 'with an email target' do
        let!(:target) do
          create :target,
                 alert: alert,
                 detail: {
                   sender_id: sender.id,
                   subject: 'Example Email'
                 },
                 name: :email
        end
        let!(:user) do
          fixtures
            .user('user', 1)
            .events_all_time("sherlock_email_sent:#{alert.id}" => 1)
            .profiles(profile)
        end
        let!(:sender) { create :user, :registered }

        it { should eq [] }
      end
    end

    describe 'when a group matches the alert' do
      let!(:group) { fixtures.group('1', 1) }
      let!(:user) { fixtures.user('1', 1).profiles(profile).group(group) }
      let(:scope) { 'account' }

      it 'sends 1 alert' do
        should eq [{
          active_users: 0,
          display_name: 'No Name (1)',
          id: 1,
          owner_email: nil,
          score: 0.0,
          score_change: 0.0,
          total_users: 1,
          tracking_id: '1',
          url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/1"
        }]
      end

      describe 'with adoption as a custom trait' do
        let(:alert_params) do
          default_alert_params.merge(display_traits: %i[adoption_rate_recent])
        end

        it 'sends 1 alert' do
          should eq [{
            adoption_rate_recent: 0.0,
            display_name: 'No Name (1)',
            id: 1,
            owner_email: nil,
            score: 0.0,
            score_change: 0.0,
            tracking_id: '1',
            url: "https://app.sherlockscore.com/scores/#{score.id}/accounts/1"
          }]
        end
      end
    end

    describe 'with an email target' do
      let!(:target) do
        create :target,
               alert: alert,
               detail: {
                 recipient_id: :score,
                 sender_id: user.id,
                 subject: 'Example Email'
               },
               name: :email
      end
      let!(:score_user) do
        fixtures
          .user('score', 1)
          .calculations(profile, score: 0.5)
          .group(group)
          .profiles(profile)
          .traits(email: 'score@example.com')
      end
      let!(:user) { create :user, :registered }
      let(:group) { fixtures.group('test') }
      let(:scope) { 'account' }
      let(:subject_ids) { [group.id] }

      it 'fetches the correct recipient email address' do
        is_expected.to match(array_including(hash_including(contact_email: 'score@example.com')))
      end

      describe 'when an email has been sent' do
        let!(:email_sent) { score_user.events_all_time("sherlock_email_sent:#{alert.id}" => 1) }

        it 'does not send another email' do
          should eq []
        end
      end
    end

    describe 'with a custom filter' do
      let!(:target) do
        create :target,
               alert: alert,
               detail: {
                  recipient_id: :custom,
                  sender_id: user.id,
                  subject: 'Example Email',
                  recipient_filter: {
                    operands: [
                      {
                        comparison_mode: "contains",
                        comparison_string: "el",
                        negate: false,
                        property: "city",
                        type: "property"
                      },
                      {
                        comparison_mode: "greater_than",
                        comparison_string: 1,
                        negate: false,
                        score_id: 1,
                        type: "score"
                      }
                    ],
                    type: 'and'
                  }
               },
               name: :email
      end
      let!(:score_user_1) do
        fixtures
          .user('score', 1)
          .calculations(profile, score: 0.5)
          .group(group)
          .profiles(profile)
          .traits(email: 'score1@example.com', city: 'El Aaiún')
      end
      let!(:score_user_2) do
        fixtures
          .user('score', 2)
          .calculations(profile, score: 1.5)
          .group(group)
          .profiles(profile)
          .traits(email: 'score2@example.com', city: 'Atlantis')
      end
      let!(:score_user_3) do
        fixtures
          .user('score', 3)
          .calculations(profile, score: 1.5)
          .group(group)
          .profiles(profile)
          .traits(email: 'score3@example.com', city: 'El Dorado')
      end
      let!(:user) { create :user, :registered }
      let(:group) { fixtures.group('test') }
      let(:scope) { 'account' }
      let(:subject_ids) { [group.id] }

      it 'fetches the correct recipient email address' do
        is_expected.to match(array_including(hash_including(contact_email: 'score3@example.com')))
      end

      describe 'when an email has been sent' do
        let!(:email_sent) { score_user_3.events_all_time("sherlock_email_sent:#{alert.id}" => 1) }

        it 'does not send another email' do
          should eq []
        end
      end
    end
  end
end
