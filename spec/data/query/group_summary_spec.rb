require 'rails_helper'

RSpec.describe Query::GroupSummary do
  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    let(:profile) { fixtures.profile(1) }

    describe '#group_stats' do
      let(:lookback) { 7 }
      let(:options) { {} }

      def round(f)
        f.round(4)
      end

      subject do
        results = factory.group_summary(
          profile_only: true,
          profile_id: profile.id,
          segment_id: options[:segment_id],
          active: options[:active_groups],
          adoption_lookback: lookback,
          timezone: 'UTC',
          include: {
            total_groups: true,
            active_groups: true,
            active_groups_yesterday: true,
            avg_score: true,
            avg_score_yesterday: true,
            avg_total_score: true,
            avg_total_score_yesterday: true,
            avg_active_users: true,
            avg_active_users_yesterday: true,
            avg_active_users_percentage: true,
            avg_active_users_percentage_yesterday: true,
            avg_adoption_rate: true,
            avg_overall_adoption_rate: true
          }
        ).first&.symbolize_keys

        results.each do |key, value|
          if value.is_a?(BigDecimal)
            value = value.to_f
          end
          if value.is_a?(Float)
            value = round(value)
          end
          results[key] = value
        end
      end

      let(:empty_stats) do
        {
          active_groups: 0,
          active_groups_yesterday: 0,
          total_groups: 0,
          avg_score: 0.0,
          avg_score_yesterday: 0.0,
          avg_total_score: 0.0,
          avg_total_score_yesterday: 0.0,
          avg_active_users: 0.0,
          avg_active_users_yesterday: 0.0,
          avg_active_users_percentage: 0.0,
          avg_active_users_percentage_yesterday: 0.0,
          avg_overall_adoption_rate: 0.0,
          avg_adoption_rate: 0.0
        }
      end

      context 'when there are no groups' do
        it 'is empty stats' do
          expect(subject).to eq empty_stats
        end
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme') }
        let!(:group2) { fixtures.group('xyz') }
        let!(:group3) { fixtures.group('abc') }

        context 'when there are no users' do
          it 'is empty stats' do
            expect(subject).to eq empty_stats
          end
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('789') }
          let!(:user4) { fixtures.user('000') }
          let!(:user5) { fixtures.user('012') }
          let!(:user6) { fixtures.user('023') }

          context 'when the users do not belong to the group' do
            it 'is empty stats' do
              expect(subject).to eq empty_stats
            end
          end

          context 'when users belong to groups' do
            before do
              group1.users(user1, user2)
              group2.users(user3, user4)
              group3.users(user5, user6)
            end

            context 'when the users are inactive' do
              it 'is empty stats' do
                expect(subject).to eq empty_stats
              end
            end

            context 'when the users are active' do
              before do
                # group1:
                user1
                  .calculations(profile, score: 0.5, score_yesterday: 0.0, last_seen: 0)
                  .events_by_day(page_view: [0, -1, -3])
                  .events_all_time(page_view: 10, ran_report: 10, signed_up: 10)
                user2
                  .calculations(profile, score: 0.25, score_yesterday: 0.125, last_seen: -1)
                  .events_by_day(ran_report: -1)
                  .events_all_time(page_view: 10)
                group1.calculations(profile, score: 0.375, score_yesterday: 0.125, score_change: 0.25)

                # group2:
                user3
                  .calculations(profile, score: 0.0, score_yesterday: 0.0)
                  .events_by_day(page_view: -1, ran_report: -1, signed_up: -1, last_seen: -1)
                  .events_all_time(page_view: 1, ran_report: 1, signed_up: 1)
                user4
                  .calculations(profile, score: 0.0, score_yesterday: 0.125)
                group2.calculations(profile, score: 0.0, score_yesterday: 0.125, score_change: -0.125)

                # group3:
                user5
                  .calculations(profile, score: 0.125, score_yesterday: 1.0, last_seen: -1)
                  .events_by_day(page_view: -1, signed_up: -1)
                  .events_all_time(page_view: 1, ran_report: 1, signed_up: 1)
                user6
                  .calculations(profile, score: 0.0, score_yesterday: 0.75, last_seen: 0)
                  .events_by_day(page_view: -1, ran_report: -1, signed_up: [0, -8])
                  .events_all_time(page_view: 10, ran_report: 10, signed_up: 10)
                group3.calculations(profile, score: 0.125, score_yesterday: 0.875, score_change: -0.75)
              end

              context 'when the users are not part of the profile' do
                it 'is empty stats' do
                  expect(subject).to eq empty_stats
                end
              end

              context 'when the users are part of the profile' do
                before { profile.users(user1, user2, user3, user4, user5, user6) }

                let(:expected_results) do
                  {
                    active_groups: 2,
                    active_groups_yesterday: 3,
                    total_groups: 3,
                    avg_score: 0.25,                                       # ((0.5+0.25) / 2 + 0.125) / 2 -- group2 isn't included because there were not active users
                    avg_score_yesterday: 0.375,                            # ((1+0.75)/2 + 0.125 + 0.125) / 3
                    avg_total_score: round(0.875/3.0),                     # (.75+0+.125)/3 -- group2 is included??
                    avg_total_score_yesterday: round(2.0/3.0),             # (1.75+.125+.125)/3
                    avg_active_users: 2,                                   # (2+2)/2 -- group2 isn't included
                    avg_active_users_yesterday: round(4.0/3.0),            # (2+1+1)/3
                    avg_active_users_percentage: 1.0,                      # (1+1)/2 -- group2 isn't included
                    avg_active_users_percentage_yesterday: round(2.0/3.0), # (0.5+0.5+1)/3
                    avg_overall_adoption_rate: 1.0,
                    avg_adoption_rate: round(((2.0/3.0)+1)/2.0)
                  }
                end

                context 'when the events are not part of the scoring profile' do
                  it 'is group stats' do
                    expect(subject).to eq expected_results.merge(
                      avg_overall_adoption_rate: 0.0,
                      avg_adoption_rate: 0.0
                    )
                  end
                end

                context 'when the events are part of the scoring profile' do
                  before { profile.weights(page_view: 1, signed_up: 10, ran_report: 100) }

                  it 'is group stats' do
                    expect(subject).to eq expected_results
                  end

                  context 'when limiting results to active groups' do
                    let(:options) { {active_groups: true} }

                    it 'is active group stats' do
                      expect(subject).to eq(
                        active_groups: 2,
                        active_groups_yesterday: 2,
                        total_groups: 2,
                        avg_score: 0.25,
                        avg_score_yesterday: 0.5,
                        avg_total_score: 0.4375,
                        avg_total_score_yesterday: 0.9375,
                        avg_active_users: 2,
                        avg_active_users_yesterday: 1.5,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_overall_adoption_rate: 1.0,
                        avg_adoption_rate: round(((2.0/3.0)+1)/2.0)
                      )
                    end
                  end

                  context 'when a group is blacklisted' do
                    before { group1.blacklist }

                    it 'is omitted' do
                      expect(subject).to eq(
                        active_groups: 1,
                        active_groups_yesterday: 2,
                        total_groups: 2,
                        avg_score: 0.125,
                        avg_score_yesterday: 0.5,
                        avg_total_score: 0.0625,
                        avg_total_score_yesterday: 0.9375,
                        avg_active_users: 2.0,
                        avg_active_users_yesterday: 1.5,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_overall_adoption_rate: 1.0,
                        avg_adoption_rate: 1.0
                      )
                    end
                  end

                  context 'when users are blacklisted' do
                    before do
                      user1.blacklist
                      user2.blacklist
                    end

                    it 'they are omitted from results' do
                      expect(subject).to eq(
                        active_groups: 1,
                        active_groups_yesterday: 2,
                        total_groups: 2,
                        avg_score: 0.125,
                        avg_score_yesterday: 0.5,
                        avg_total_score: 0.0625,
                        avg_total_score_yesterday: 0.9375,
                        avg_active_users: 2.0,
                        avg_active_users_yesterday: 1.5,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_overall_adoption_rate: 1.0,
                        avg_adoption_rate: 1.0
                      )
                    end
                  end

                  context 'when limiting results to just a segment' do
                    let(:options) { {segment_id: 23} }

                    before do
                      group2.segment(profile, 23)
                      group3.segment(profile, 23)
                    end

                    it 'they are omitted from results' do
                      expect(subject).to eq(
                        active_groups: 1,
                        active_groups_yesterday: 2,
                        total_groups: 2,
                        avg_score: 0.125,
                        avg_score_yesterday: 0.5,
                        avg_total_score: 0.0625,
                        avg_total_score_yesterday: 0.9375,
                        avg_active_users: 2.0,
                        avg_active_users_yesterday: 1.5,
                        avg_active_users_percentage: 1.0,
                        avg_active_users_percentage_yesterday: 0.75,
                        avg_overall_adoption_rate: 1.0,
                        avg_adoption_rate: 1.0
                      )
                    end
                  end
                end
              end
            end
          end
        end
      end
    end

    describe '#count_groups' do
      let(:options) { {} }

      subject do
        factory.group_summary(
          profile_only: true,
          profile_id: profile.id,
          segment_id: options[:segment_id],
          active: options[:active_groups],
          timezone: 'UTC',
          include: {
            total_groups: true
          }
        ).pluck_first('total_groups')
      end

      context 'when there are no groups' do
        it 'is zero' do
          expect(subject).to eq 0
        end
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme') }
        let!(:group2) { fixtures.group('abc') }
        let!(:group3) { fixtures.group('xyz') }

        context 'when there are no users' do
          it 'is zero' do
            expect(subject).to eq 0
          end
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('000') }
          let!(:user4) { fixtures.user('010') }

          context 'when the groups have no users' do
            it 'is zero' do
              expect(subject).to eq 0
            end
          end

          context 'when the users belong to groups' do
            before do
              group1.users(user1, user2)
              group2.users(user3)
            end

            context 'when the users do not belong to the profile' do
              it 'is zero' do
                expect(subject).to eq 0
              end
            end

            context 'when the users belong to the profile' do
              before do
                user1.profiles(profile)
                user2.profiles(profile)
                user3.profiles(profile)
                user4.profiles(profile)
              end

              it 'is the number of groups that have profile users' do
                expect(subject).to eq 2
              end

              context 'when only considering active groups' do
                let(:options) { {active_groups: true} }

                context 'when no groups are active' do
                  it 'is zero' do
                    expect(subject).to eq 0
                  end
                end

                context 'when a group is active' do
                  before { group2.calculations(profile, score: 0.5) } # => only group2 is active

                  it 'is the number of active groups' do
                    expect(subject).to eq 1
                  end
                end
              end

              context 'when only considering groups from a segment' do
                let(:options) { {segment_id: 23} }

                context 'when no groups belong to the segment' do
                  it 'is zero' do
                    expect(subject).to eq 0
                  end
                end

                context 'when a group belongs to the segment' do
                  before { group2.segment(profile, 23) }

                  it 'is the number of groups in the segment' do
                    expect(subject).to eq 1
                  end
                end
              end

              context 'when a group is blacklisted' do
                before { group2.blacklist }

                it 'is omitted' do
                  expect(subject).to eq 1
                end
              end

              context 'when a user is blacklisted' do
                context 'when the user belongs to a group that has other non-blacklisted users' do
                  before { user1.blacklist }

                  it 'does not affect count' do
                    expect(subject).to eq 2
                  end
                end

                context 'when the user is the only member of a group' do
                  before { user3.blacklist }

                  it 'is omitted count' do
                    expect(subject).to eq 1
                  end
                end
              end
            end
          end
        end
      end
    end
  end
end
