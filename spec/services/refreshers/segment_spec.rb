require 'rails_helper'

RSpec.describe Refreshers::Segment do
  let(:refresher) { described_class.new(segment, connection) }

  let!(:visited_site) { fixtures.event('visited site') }

  let(:created_at) { Time.now - 2.days }
  let(:refreshed_at) { Time.now - 1.day }

  let(:product) { create(:product) }
  let(:score) { create(:score, product: product) }
  let(:segment) { create(:segment, score: score, product: product, filter_definition: filter_definition, scope: scope, created_at: created_at) }

  let(:profile) { fixtures.profile(score.id) }

  let(:filter_definition) do
    {
      type: 'and',
      operands: [
        {
          type: 'event',
          event: 'visited site'
        }
      ]
    }
  end

  let(:segment_current_users) { fixtures.select(:segment_current_users, :profile_id, :segment_id, :user_id) }
  let(:segment_previous_users) { fixtures.select(:segment_previous_users, :profile_id, :segment_id, :user_id) }

  let(:segment_current_groups) { fixtures.select(:segment_current_groups, :profile_id, :segment_id, :group_id) }
  let(:segment_previous_groups) { fixtures.select(:segment_previous_groups, :profile_id, :segment_id, :group_id) }

  let(:user_segment_history) { fixtures.select(:user_segment_history, :profile_id, :segment_id, :start_timestamp, :end_timestamp, :event, :user_id) }
  let(:group_segment_history) { fixtures.select(:group_segment_history, :profile_id, :segment_id, :start_timestamp, :end_timestamp, :event, :group_id) }

  describe '#refresh' do
    subject do
      Timecop.freeze(refreshed_at) { refresher.refresh }
    end

    context 'when the segment is scoped to users' do
      let(:scope) { 'user' }

      context 'when there are no matching users' do
        it 'empties the list of current users' do
          subject

          expect(segment_current_users).to be_empty
          expect(segment_previous_users).to be_empty
          expect(user_segment_history).to be_empty
        end

        it 'updates the refreshed_at timestamp' do
          expect(segment.refreshed_at).to be_nil

          subject

          expect(segment.refreshed_at).to eq refreshed_at.utc.change(usec: 0)
        end
      end

      context 'when there are matching users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }
        let!(:user4) { fixtures.user('000', id = 4) }

        before do
          user1.events_all_time({ visited_site => 1 })
          user2.events_all_time({ visited_site => 10 })
          user3.events_all_time({ visited_site => 100 })
          # user4 did not do the event
        end

        context 'when the users are not part of the profile' do
          it 'empties the list of current users' do
            subject

            expect(segment_current_users).to be_empty
            expect(segment_previous_users).to be_empty
            expect(user_segment_history).to be_empty
          end

          context 'when users were in the segment previously' do
            before do
              user1.segment(profile, segment.id)
              user2.segment(profile, segment.id)
              user4.segment(profile, segment.id)
            end

            it 'empties the current list' do
              subject

              expect(segment_current_users).to be_empty
            end

            it 'adds the previous list of users to segment_previous_users' do
              subject

              expect(segment_previous_users).to eq [
                {profile_id: profile.id, segment_id: segment.id, user_id: 1},
                {profile_id: profile.id, segment_id: segment.id, user_id: 2},
                {profile_id: profile.id, segment_id: segment.id, user_id: 4}
              ]
            end

            it 'adds entries to the history' do
              subject

              expect(user_segment_history).to eq [
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 1},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 2},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 4}
              ]
            end
          end
        end

        context 'when the users are part of the profile' do
          before { profile.users(user1, user3, user4) } # note: user2 intentionally omitted

          context 'when no users were in the segment previously' do
            it 'updates the current list' do
              subject

              expect(segment_current_users).to eq [
                {profile_id: profile.id, segment_id: segment.id, user_id: 1},
                {profile_id: profile.id, segment_id: segment.id, user_id: 3}
              ]
            end

            it 'does not add users to the previous list' do
              subject

              expect(segment_previous_users).to be_empty
            end

            it 'adds entries to the history' do
              subject

              expect(user_segment_history).to eq [
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', user_id: 1},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', user_id: 3}
              ]
            end
          end

          context 'when users were in the segment previously' do
            before do
              user1.segment(profile, segment.id)
              user2.segment(profile, segment.id)
              user4.segment(profile, segment.id)
            end

            it 'updates the current list' do
              subject

              expect(segment_current_users).to eq [
                {profile_id: profile.id, segment_id: segment.id, user_id: 1},
                {profile_id: profile.id, segment_id: segment.id, user_id: 3}
              ]
            end

            it 'adds the previous list of users to segment_previous_users' do
              subject

              expect(segment_previous_users).to eq [
                {profile_id: profile.id, segment_id: segment.id, user_id: 1},
                {profile_id: profile.id, segment_id: segment.id, user_id: 2},
                {profile_id: profile.id, segment_id: segment.id, user_id: 4}
              ]
            end

            it 'adds entries to the history' do
              subject

              expect(user_segment_history).to eq [
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', user_id: 3},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 2},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 4}
              ]
            end

            context 'when running subsequent refreshes' do
              let(:next_refresh) { refreshed_at + 1.day }

              def refresh_twice
                # calculate the initial segment state:
                subject
                # user4 enters the segment by doing the event:
                user4.events_all_time({ visited_site => 1000 })
                # refresh again:
                Timecop.freeze(next_refresh) { refresher.refresh }
              end

              it 'appends history' do
                refresh_twice

                expect(user_segment_history).to eq [
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', user_id: 3},
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 2},
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', user_id: 4},

                  # new entry:
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: refreshed_at.to_i, end_timestamp: next_refresh.to_i, event: 'entry', user_id: 4}
                ]
              end

              context 'when previous entries started before the MAX_HISTORY cutoff point' do
                let(:created_at) { Time.now - 9.days }
                let(:refreshed_at) { Time.now - 6.days  }
                let(:next_refresh) { Time.now }

                it 'does not remove them' do
                  refresh_twice

                  expect(user_segment_history.length).to eq 4
                end

                context 'when previous entries bounding timestamps were both before the MAX_HISTORY cutoff point' do
                  let(:refreshed_at) { Time.now - 8.days }

                  it 'removes them' do
                    refresh_twice

                    expect(user_segment_history.length).to eq 1
                  end
                end
              end
            end

            context 'when rows from other segments are present' do
              let(:other_profile) { profile.id + 1 }
              let(:other_segment) { segment.id + 1 }

              before do
                user1.segment(other_profile, other_segment)
                user1.previous_segment(other_profile, other_segment)
              end

              it 'preserves the rows' do
                subject

                expect(segment_current_users).to eq [
                  {profile_id: profile.id, segment_id: segment.id, user_id: 1},
                  {profile_id: profile.id, segment_id: segment.id, user_id: 3},
                  {profile_id: other_profile, segment_id: other_segment, user_id: 1}
                ]

                expect(segment_previous_users).to eq [
                  {profile_id: profile.id, segment_id: segment.id, user_id: 1},
                  {profile_id: profile.id, segment_id: segment.id, user_id: 2},
                  {profile_id: profile.id, segment_id: segment.id, user_id: 4},
                  {profile_id: other_profile, segment_id: other_segment, user_id: 1}
                ]
              end
            end
          end
        end
      end
    end

    context 'when the segment is scoped to accounts' do
      let(:scope) { 'account' }

      context 'when there are no matching groups' do
        it 'empties the list of current groups' do
          subject

          expect(segment_current_groups).to be_empty
          expect(segment_previous_groups).to be_empty
          expect(group_segment_history).to be_empty
        end
      end

      context 'when there are matching groups' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }
        let!(:user4) { fixtures.user('000', id = 4) }

        let!(:group1) { fixtures.group('abc', id = 10).users(user1) }
        let!(:group2) { fixtures.group('foo', id = 20).users(user2) }
        let!(:group3) { fixtures.group('bar', id = 30).users(user3) }
        let!(:group4) { fixtures.group('xyz', id = 40).users(user4) }

        before do
          user1.events_all_time({ visited_site => 1 })
          user2.events_all_time({ visited_site => 10 })
          user3.events_all_time({ visited_site => 100 })
          # user4 did not do the event
        end

        context 'when the users are not part of the profile' do
          it 'empties the list of current groups' do
            subject

            expect(segment_current_groups).to be_empty
            expect(segment_previous_groups).to be_empty
            expect(group_segment_history).to be_empty
          end

          context 'when groups were in the segment previously' do
            before do
              group1.segment(profile, segment.id)
              group2.segment(profile, segment.id)
              group4.segment(profile, segment.id)
            end

            it 'empties the current list' do
              subject

              expect(segment_current_groups).to be_empty
            end

            it 'adds the previous list of users to segment_previous_groups' do
              subject

              expect(segment_previous_groups).to eq [
                {profile_id: profile.id, segment_id: segment.id, group_id: 10},
                {profile_id: profile.id, segment_id: segment.id, group_id: 20},
                {profile_id: profile.id, segment_id: segment.id, group_id: 40}
              ]
            end

            it 'adds entries to the history' do
              subject

              expect(group_segment_history).to eq [
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 10},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 20},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 40}
              ]
            end
          end
        end

        context 'when the users are part of the profile' do
          before { profile.users(user1, user3, user4) } # note: user2 intentionally omitted

          context 'when no groups were in the segment previously' do
            it 'updates the current list' do
              subject

              expect(segment_current_groups).to eq [
                {profile_id: profile.id, segment_id: segment.id, group_id: 10},
                {profile_id: profile.id, segment_id: segment.id, group_id: 30}
              ]
            end

            it 'does not add groups to the previous list' do
              subject

              expect(segment_previous_groups).to be_empty
            end

            it 'adds entries to the history' do
              subject

              expect(group_segment_history).to eq [
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', group_id: 10},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', group_id: 30}
              ]
            end
          end

          context 'when groups were in the segment previously' do
            before do
              group1.segment(profile, segment.id)
              group2.segment(profile, segment.id)
              group4.segment(profile, segment.id)
            end

            it 'updates the current list' do
              subject

              expect(segment_current_groups).to eq [
                {profile_id: profile.id, segment_id: segment.id, group_id: 10},
                {profile_id: profile.id, segment_id: segment.id, group_id: 30}
              ]
            end

            it 'adds the previous list of users to segment_previous_groups' do
              subject

              expect(segment_previous_groups).to eq [
                {profile_id: profile.id, segment_id: segment.id, group_id: 10},
                {profile_id: profile.id, segment_id: segment.id, group_id: 20},
                {profile_id: profile.id, segment_id: segment.id, group_id: 40}
              ]
            end

            it 'adds entries to the history' do
              subject

              expect(group_segment_history).to eq [
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', group_id: 30},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 20},
                {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 40}
              ]
            end

            context 'when running subsequent refreshes' do
              let(:next_refresh) { refreshed_at + 1.day }

              def refresh_twice
                # calculate the initial segment state:
                subject
                # user4/group4 enters the segment by doing the event:
                user4.events_all_time({ visited_site => 1000 })
                # refresh again:
                Timecop.freeze(next_refresh) { refresher.refresh }
              end

              it 'appends history' do
                refresh_twice

                expect(group_segment_history).to eq [
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'entry', group_id: 30},
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 20},
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: created_at.to_i, end_timestamp: refreshed_at.to_i, event: 'exit', group_id: 40},

                  # new entry:
                  {profile_id: profile.id, segment_id: segment.id, start_timestamp: refreshed_at.to_i, end_timestamp: next_refresh.to_i, event: 'entry', group_id: 40}
                ]
              end

              context 'when previous entries started before the MAX_HISTORY cutoff point' do
                let(:created_at) { Time.now - 9.days }
                let(:refreshed_at) { Time.now - 6.days  }
                let(:next_refresh) { Time.now }

                it 'does not remove them' do
                  refresh_twice

                  expect(group_segment_history.length).to eq 4
                end

                context 'when previous entries bounding timestamps were both before the MAX_HISTORY cutoff point' do
                  let(:refreshed_at) { Time.now - 8.days }

                  it 'removes them' do
                    refresh_twice

                    expect(group_segment_history.length).to eq 1
                  end
                end
              end
            end

            context 'when rows from other segments are present' do
              let(:other_profile) { profile.id + 1 }
              let(:other_segment) { segment.id + 1 }

              before do
                group1.segment(other_profile, other_segment)
                group1.previous_segment(other_profile, other_segment)
              end

              it 'preserves the rows' do
                subject

                expect(segment_current_groups).to eq [
                  {profile_id: profile.id, segment_id: segment.id, group_id: 10},
                  {profile_id: profile.id, segment_id: segment.id, group_id: 30},
                  {profile_id: other_profile, segment_id: other_segment, group_id: 10}
                ]

                expect(segment_previous_groups).to eq [
                  {profile_id: profile.id, segment_id: segment.id, group_id: 10},
                  {profile_id: profile.id, segment_id: segment.id, group_id: 20},
                  {profile_id: profile.id, segment_id: segment.id, group_id: 40},
                  {profile_id: other_profile, segment_id: other_segment, group_id: 10}
                ]
              end
            end
          end
        end
      end
    end
  end
end
