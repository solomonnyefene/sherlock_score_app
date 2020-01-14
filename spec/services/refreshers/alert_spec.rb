require 'rails_helper'

RSpec.describe Refreshers::Alert do
  let(:now) { Time.now }

  let(:refresher) { described_class.new(alert, connection, now) }

  let!(:visited_site) { fixtures.event(:visited_site) }
  let!(:ran_report) { fixtures.event(:ran_report) }

  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }

  let(:connection_authorization) { create(:connection_authorization, product: product, integration: 'slack') }

  def select_subjects(table)
    fixtures.select(table, :alert_id, :subject_id).map do |row|
      [row[:alert_id], row[:subject_id]]
    end
  end

  let(:alert_current_subjects) { select_subjects(:alert_current_subjects) }
  let(:alert_previous_subjects) { select_subjects(:alert_previous_subjects) }

  let(:alert_history) { fixtures.select(:alert_history, :alert_id, :start_timestamp, :end_timestamp, :event, :subject_id) }

  subject { refresher.refresh }

  let!(:user1) { fixtures.user('123', 1).profiles(score.id) }
  let!(:user2) { fixtures.user('456', 2).profiles(score.id) }
  let!(:user3) { fixtures.user('789', 3).profiles(score.id) }
  let!(:user4) { fixtures.user('012', 4).profiles(score.id) }
  let!(:user5) { fixtures.user('034', 5).profiles(score.id) }

  context 'when the alert filter_type = segment' do
    let(:segment) { create(:segment, score: score, product: product, filter_definition: segment_filter, scope: scope) }

    let(:scope) { 'user' }

    let(:segment_filter) do
      {
        type: 'and',
        operands: [
          {
            type: 'event',
            event: 'visited_site'
          }
        ]
      }
    end

    let!(:alert) do
      create(
        :alert,
        channel: 'slack',
        connection_authorization: connection_authorization,
        custom_filter: custom_filter,
        filter_type: 'segment',
        frequency: 'realtime',
        name: 'Best alert',
        product: product,
        refreshed_at: refreshed_at,
        scope: scope,
        score: score,
        segment: segment,
        slack_channel_id: '12345'
      )
    end

    let(:custom_filter) { nil }

    let(:other_alert) { alert.id + 1 }

    context 'when it is the first run' do
      let(:refreshed_at) { nil }

      context 'when nobody matches the segment filter' do
        context 'when the tables are empty to begin with' do
          it 'is a noop' do
            subject

            expect(alert_current_subjects).to be_empty
            expect(alert_previous_subjects).to be_empty
            expect(alert_history).to be_empty
          end

          it 'sets the refreshed_at timestamp' do
            subject

            expect(alert.reload.refreshed_at).to eq now.change(usec: 0)
          end
        end

        context 'when there were existing subjects, e.g. from some prior configuration' do
          before do
            fixtures.insert(
              :alert_current_subjects,
              { alert_id: alert.id, subject_id: 1 },   # cleared
              { alert_id: other_alert, subject_id: 2 } # retained
            )

            fixtures.insert(
              :alert_previous_subjects,
              { alert_id: alert.id, subject_id: 1 },   # cleared
              { alert_id: alert.id, subject_id: 2 },   # cleared
              { alert_id: other_alert, subject_id: 1 } # retained
            )

            fixtures.insert(
              :alert_history,
              { alert_id: alert.id, subject_id: 1, event: 'entry', start_timestamp: 1000, end_timestamp: 2000 },   # cleared
              { alert_id: other_alert, subject_id: 1, event: 'entry', start_timestamp: 2000, end_timestamp: 3000 } # retained
            )
          end

          it 'clears out previous subjects from the alert' do
            subject

            expect(alert_current_subjects).to eq [[other_alert, 2]]
            expect(alert_previous_subjects).to eq [[other_alert, 1]]
            expect(alert_history).to eq [
              { alert_id: other_alert, subject_id: 1, event: 'entry', start_timestamp: 2000, end_timestamp: 3000 }
            ]
          end
        end
      end

      context 'when people match the segment filter' do
        before do
          user1.events_all_time(visited_site: 1)
          user2.events_all_time(visited_site: 2)
        end

        it 'populates current and previous subjects' do
          subject

          expect(alert_current_subjects).to eq [[alert.id, 1], [alert.id, 2]]
          expect(alert_previous_subjects).to eq [[alert.id, 1], [alert.id, 2]]
        end

        it 'does not add entries to the history table' do
          subject

          expect(alert_history).to be_empty
        end

        context 'when a user is blacklisted' do
          before { user1.blacklist }

          it 'is omitted from the list' do
            subject

            expect(alert_current_subjects).to eq [[alert.id, 2]]
            expect(alert_previous_subjects).to eq [[alert.id, 2]]
          end
        end

        context 'when a second, custom filter is attached' do
          let(:custom_filter) do
            {
              type: 'and',
              operands: [
                {
                  type: 'event',
                  event: 'ran_report'
                }
              ]
            }
          end

          before { user2.events_all_time(ran_report: 1) }

          it 'is applied' do
            subject

            expect(alert_current_subjects).to eq [[alert.id, 2]]
            expect(alert_previous_subjects).to eq [[alert.id, 2]]
          end
        end

        context 'when the segment is account scoped' do
          let(:scope) { 'account' }

          before do
            fixtures.group('abc', 4).users(user1)
            fixtures.group('xyz', 5).users(user2)
          end

          it 'populates current and previous subjects' do
            subject

            expect(alert_current_subjects).to eq [[alert.id, 4], [alert.id, 5]]
            expect(alert_previous_subjects).to eq [[alert.id, 4], [alert.id, 5]]
          end

          context 'when a user is blacklisted' do
            before { user1.blacklist }

            it 'is omitted from the list' do
              subject

              expect(alert_current_subjects).to eq [[alert.id, 5]]
              expect(alert_previous_subjects).to eq [[alert.id, 5]]
            end
          end

          context 'when a group is blacklisted' do
            before { fixtures.group('xyz').blacklist }

            it 'is omitted from the list' do
              subject

              expect(alert_current_subjects).to eq [[alert.id, 4]]
              expect(alert_previous_subjects).to eq [[alert.id, 4]]
            end
          end
        end
      end
    end

    context 'when it is not the first run' do
      let(:refreshed_at) { now - 1.day }

      context 'when nobody matches the segment filter' do
        context 'when the tables are empty to begin with' do
          it 'is a noop' do
            subject

            expect(alert_current_subjects).to be_empty
            expect(alert_previous_subjects).to be_empty
            expect(alert_history).to be_empty
          end

          it 'updates the refreshed_at timestamp' do
            subject

            expect(alert.reload.refreshed_at).to eq now.change(usec: 0)
          end
        end

        context 'when there were existing subjects' do
          before do
            fixtures.insert(
              :alert_current_subjects,
              { alert_id: alert.id, subject_id: 1 },   # moved to previous
              { alert_id: other_alert, subject_id: 2 } # retained
            )

            fixtures.insert(
              :alert_previous_subjects,
              { alert_id: alert.id, subject_id: 2 },   # cleared
              { alert_id: other_alert, subject_id: 1 } # retained
            )

            fixtures.insert(
              :alert_history,
              { alert_id: alert.id, subject_id: 1, event: 'entry', start_timestamp: 1000, end_timestamp: 2000 },                               # cleared, since it's past MAX_HISTORY
              { alert_id: alert.id, subject_id: 1, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: refreshed_at.to_i + 1 }, # retained
              { alert_id: other_alert, subject_id: 1, event: 'entry', start_timestamp: 2000, end_timestamp: 3000 }                             # retained
            )
          end

          it 'calculates diffs' do
            subject

            expect(alert_current_subjects).to eq [[other_alert, 2]]
            expect(alert_previous_subjects).to eq [[alert.id, 1], [other_alert, 1]]

            expect(alert_history).to eq [
              { alert_id: alert.id, subject_id: 1, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: refreshed_at.to_i + 1 },

              # new entry:
              { alert_id: alert.id, subject_id: 1, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },

              { alert_id: other_alert, subject_id: 1, event: 'entry', start_timestamp: 2000, end_timestamp: 3000 }
            ]
          end
        end
      end

      context 'when people match the segment filter' do
        before do
          user1.events_all_time(visited_site: 1)
          user2.events_all_time(visited_site: 2)
        end

        context 'when there were no subjects previously' do
          it 'populates current and previous subjects' do
            subject

            expect(alert_current_subjects).to eq [[alert.id, 1], [alert.id, 2]]
            expect(alert_previous_subjects).to eq []
          end

          it 'adds entries to the history table' do
            subject

            expect(alert_history).to eq [
              { alert_id: alert.id, subject_id: 1, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
              { alert_id: alert.id, subject_id: 2, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
            ]
          end
        end

        context 'when there were subjects previously' do
          before do
            fixtures.insert(
              :alert_current_subjects,
              { alert_id: alert.id, subject_id: 1 },
              { alert_id: alert.id, subject_id: 3 }
            )
          end

          it 'populates current and previous subjects' do
            subject

            expect(alert_current_subjects).to eq [[alert.id, 1], [alert.id, 2]]
            expect(alert_previous_subjects).to eq [[alert.id, 1], [alert.id, 3]]
          end

          it 'adds entries to the history table' do
            subject

            expect(alert_history).to eq [
              { alert_id: alert.id, subject_id: 2, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
              { alert_id: alert.id, subject_id: 3, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i }
            ]
          end
        end
      end
    end
  end

  context 'when the alert filter_type = custom' do
    let(:scope) { 'user' }

    let(:filter) do
      {
        type: 'and',
        operands: [
          {
            type: 'event',
            event: 'visited_site'
          }
        ]
      }
    end

    let!(:alert) do
      create(
        :alert,
        channel: 'slack',
        connection_authorization: connection_authorization,
        custom_filter: filter,
        filter_type: 'custom',
        frequency: 'realtime',
        name: 'Best alert',
        product: product,
        refreshed_at: refreshed_at,
        scope: scope,
        score: score,
        slack_channel_id: '12345'
      )
    end

    let(:refreshed_at) { now - 1.day }

    context 'when people match the filter' do
      before do
        user1.events_all_time(visited_site: 1)
        user2.events_all_time(visited_site: 2)
      end

      context 'when there were subjects previously' do
        before do
          fixtures.insert(
            :alert_current_subjects,
            { alert_id: alert.id, subject_id: 1 },
            { alert_id: alert.id, subject_id: 3 }
          )
        end

        it 'populates current and previous subjects' do
          subject

          expect(alert_current_subjects).to eq [[alert.id, 1], [alert.id, 2]]
          expect(alert_previous_subjects).to eq [[alert.id, 1], [alert.id, 3]]
        end

        it 'adds entries to the history table' do
          subject

          expect(alert_history).to eq [
            { alert_id: alert.id, subject_id: 2, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
            { alert_id: alert.id, subject_id: 3, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i }
          ]
        end
      end
    end
  end

  context 'when the alert filter_type = new_user' do
    let(:scope) { 'user' }

    let!(:alert) do
      create(
        :alert,
        channel: 'slack',
        connection_authorization: connection_authorization,
        filter_type: 'new_user',
        frequency: 'realtime',
        name: 'New user alert',
        new_user_action: new_user_action,
        product: product,
        refreshed_at: refreshed_at,
        scope: 'user',
        slack_channel_id: '12345'
      )
    end

    let(:new_user_action) { 'signed_up' }

    let(:refreshed_at) { now - 1.day }

    context 'when people match the filter' do
      let(:today) { Time.now.utc.iso8601 }

      before do
        user1.traits(created_at: today)
        user3.traits(created_at: today)
      end

      context 'when there were subjects previously' do
        before do
          fixtures.insert(
            :alert_current_subjects,
            { alert_id: alert.id, subject_id: 1 },
            { alert_id: alert.id, subject_id: 2 }
          )
        end

        it 'populates current and previous subjects' do
          subject

          expect(alert_current_subjects).to eq [[alert.id, 1], [alert.id, 3]]
          expect(alert_previous_subjects).to eq [[alert.id, 1], [alert.id, 2]]
        end

        it 'adds entries to the history table' do
          subject

          expect(alert_history).to eq [
            { alert_id: alert.id, subject_id: 3, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
            { alert_id: alert.id, subject_id: 2, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
          ]
        end

        context 'when matching new users that joined an account' do
          let(:new_user_action) { 'joined_account' }

          before do
            user4.traits(created_at: today)
            user5.traits(created_at: today)
          end

          before do
            fixtures.group('xyz').users(user3, user4)
            fixtures.group('foobar').users(user5) # ignored, since it's the only user in the group
          end

          it 'populates current and previous subjects' do
            subject

            expect(alert_current_subjects).to eq [[alert.id, 3], [alert.id, 4]]
            expect(alert_previous_subjects).to eq [[alert.id, 1], [alert.id, 2]]
          end

          it 'adds entries to the history table' do
            subject

            expect(alert_history).to eq [
              { alert_id: alert.id, subject_id: 3, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
              { alert_id: alert.id, subject_id: 4, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
              { alert_id: alert.id, subject_id: 1, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
              { alert_id: alert.id, subject_id: 2, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
            ]
          end
        end
      end
    end
  end

  context 'when the alert filter_type = new_account' do
    let(:scope) { 'user' }

    let!(:alert) do
      create(
        :alert,
        channel: 'slack',
        connection_authorization: connection_authorization,
        filter_type: 'new_account',
        frequency: 'realtime',
        name: 'New account alert',
        product: product,
        refreshed_at: refreshed_at,
        scope: 'account',
        slack_channel_id: '12345'
      )
    end

    let(:refreshed_at) { now - 1.day }

    context 'when accounts match the filter' do
      let(:today) { Time.now.utc.iso8601 }
      let(:yesterday) { (Time.now.utc - 1.day).iso8601 }

      let!(:group1) { fixtures.group('abc', 1).users(user1) }
      let!(:group2) { fixtures.group('def', 2).users(user2, user3) }
      let!(:group3) { fixtures.group('xyz', 3).users(user4) }

      before do
        # group1 has an explicit created_at trait
        group1.traits(created_at: today)

        # group2 has no explicit trait, but one of its users signed up yesterday, hence assume it was created yesterday
        user2.traits(created_at: yesterday)
        user3.traits(created_at: today)

        # group3 has no explicit trait, but its only user was created today, hence assume it was created today
        user4.traits(created_at: today)
      end

      context 'when there were subjects previously' do
        before do
          fixtures.insert(
            :alert_current_subjects,
            { alert_id: alert.id, subject_id: 1 },
            { alert_id: alert.id, subject_id: 2 }
          )
        end

        it 'populates current and previous subjects' do
          subject

          expect(alert_current_subjects).to eq [[alert.id, 1], [alert.id, 3]]
          expect(alert_previous_subjects).to eq [[alert.id, 1], [alert.id, 2]]
        end

        it 'adds entries to the history table' do
          subject

          expect(alert_history).to eq [
            { alert_id: alert.id, subject_id: 3, event: 'entry', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
            { alert_id: alert.id, subject_id: 2, event: 'exit', start_timestamp: refreshed_at.to_i, end_timestamp: now.to_i },
          ]
        end
      end
    end
  end
end
