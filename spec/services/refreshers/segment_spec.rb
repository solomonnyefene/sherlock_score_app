require 'rails_helper'

RSpec.describe Refreshers::Segment do
  let(:refresher) { described_class.new(segment, db) }

  let!(:visited_site) { fixtures.event('visited site') }

  let(:score) { create(:score) }
  let(:product) { create(:product) }
  let(:segment) { create(:segment, score: score, product: product, filter_definition: filter_definition, scope: scope) }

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

  def select(table, *fields)
    db.query(%[
      SELECT #{fields.map(&:to_s).join(', ')}
      FROM #{table.to_s}
      ORDER BY #{(1..fields.length).to_a.join(', ')}
    ]).map(&:symbolize_keys)
  end

  let(:segment_current_users) { select(:segment_current_users, :profile_id, :segment_id, :user_id) }
  let(:segment_previous_users) { select(:segment_previous_users, :profile_id, :segment_id, :user_id) }

  let(:segment_current_groups) { select(:segment_current_groups, :profile_id, :segment_id, :group_id) }
  let(:segment_previous_groups) { select(:segment_previous_groups, :profile_id, :segment_id, :group_id) }

  describe '#refresh' do
    subject { refresher.refresh }

    context 'when the segment is scoped to users' do
      let(:scope) { 'user' }

      context 'when there are no matching users' do
        it 'is a noop' do
          subject

          expect(segment_current_users).to be_empty
          expect(segment_previous_users).to be_empty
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
          it 'is a noop' do
            subject

            expect(segment_current_users).to be_empty
            expect(segment_previous_users).to be_empty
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
  end
end
