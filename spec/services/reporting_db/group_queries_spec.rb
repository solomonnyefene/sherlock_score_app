require 'rails_helper'

RSpec.describe ReportingDB::GroupQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#top_groups_by_event' do
    let(:lookback) { 7 }
    let(:limit) { 10 }

    let!(:page_view) { fixtures.event(:page_view) }
    let!(:signed_up) { fixtures.event(:signed_up) }

    let(:display_trait) { 'name' }
    let(:trait_scope) { 'group' }

    let(:event_id) { page_view.id }

    let(:results) do
      db.top_groups_by_event(event_id: event_id, profile_id: profile.id, display_trait: display_trait, trait_scope: trait_scope, lookback: lookback, limit: limit)
    end

    subject { results.map(&:symbolize_keys) }

    context 'when there are no groups' do
      it_behaves_like :no_results
    end

    context 'when there are groups' do
      let!(:group1) { fixtures.group('acme', id = 1) }
      let!(:group2) { fixtures.group('xyz', id = 2) }
      let!(:group3) { fixtures.group('foobar', id = 3) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123').profiles(profile).traits(email: 'foo@bar.com') }
        let!(:user2) { fixtures.user('456').profiles(profile) }
        let!(:user3) { fixtures.user('000').profiles(profile) }
        let!(:user4) { fixtures.user('012').profiles(profile) }
        let!(:user5) { fixtures.user('034').profiles(profile) }

        context 'when the users are inactive' do
          it_behaves_like :no_results
        end

        context 'when the users are active' do
          before do
            user1
              .events_by_day(page_view: [0, -1, -3, -8], signed_up: 0)
              .score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)

            user2
              .events_by_day(page_view: -1)
              .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)

            user3
              .events_by_day(page_view: [-1, -2, -3], signed_up: 0)
              .score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)

            user4
              .events_by_day(signed_up: 0)
              .score(profile.id, raw_score: 2000, score: 1.0, score_yesterday: 1.0, score_last_period: 1.0, score_change: 0.0)
          end

          context 'when the users do not belong to the profile' do
            it_behaves_like :no_results
          end

          context 'when the users belong to the profile' do
            before do
              user1.profiles(profile)
              user2.profiles(profile)
              user3.profiles(profile)
              user4.profiles(profile)
              user5.profiles(profile)
            end

            context 'when the users do not belong to groups' do
              it_behaves_like :no_results
            end

            context 'when the users belong to groups' do
              before do
                group1.users(user1, user2)
                group2.users(user3)
                group3.users(user4, user5)
              end

              context 'when counting page views' do
                let(:event_id) { page_view.id }

                it 'is a list of groups with count > 0' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: nil,
                      count: 3,
                      score: 0.375,
                      score_yesterday: 0.3125,
                      score_last_period: 0.125,
                      score_change: 0.0625
                    },
                    {
                      id: 2,
                      name: nil,
                      count: 3,
                      score: 0.25,
                      score_yesterday: 0.375,
                      score_last_period: 0.0,
                      score_change: -0.125
                    }
                  ]
                end

                context 'when the groups have a name' do
                  subject { results.map { |row| row['name'] } }

                  before do
                    group1.traits(name: 'ACME')
                    group2.traits(name: 'xyz')

                    user1.traits(account_name: 'acme inc.')
                    user3.traits(account_name: 'XYZ corporation')
                  end

                  context 'when using a group-scoped trait' do
                    it 'retrieves the correct name' do
                      expect(subject).to eq ['ACME', 'xyz']
                    end
                  end

                  context 'when using a user-scoped trait' do
                    let(:display_trait) { 'account_name' }
                    let(:trait_scope) { 'user' }

                    it 'retrieves the correct name' do
                      expect(subject).to eq ['acme inc.', 'XYZ corporation']
                    end
                  end
                end

                context 'when lookback is today only' do
                  let(:lookback) { 0 }

                  it 'is a list of groups who did the event today' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: nil,
                        count: 1,
                        score: 0.375,
                        score_yesterday: 0.3125,
                        score_last_period: 0.125,
                        score_change: 0.0625
                      }
                    ]
                  end
                end

                context 'when limiting results' do
                  let(:limit) { 1 }

                  it 'is the expected number of results' do
                    expect(subject).to eq [
                      {
                        id: 1,
                        name: nil,
                        count: 3,
                        score: 0.375,
                        score_yesterday: 0.3125,
                        score_last_period: 0.125,
                        score_change: 0.0625
                      }
                    ]
                  end
                end

                context 'when a user is blacklisted' do
                  before { user1.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [
                      {
                        id: 2,
                        name: nil,
                        count: 3,
                        score: 0.25,
                        score_yesterday: 0.375,
                        score_last_period: 0,
                        score_change: -0.125
                      },
                      {
                        id: 1,
                        name: nil,
                        count: 1,
                        score: 0.25,
                        score_yesterday: 0.375,
                        score_last_period: 0.0,
                        score_change: -0.125
                      }
                    ]
                  end
                end

                context 'when a group is blacklisted group' do
                  let!(:group) { group1.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [
                      {
                        id: 2,
                        name: nil,
                        count: 3,
                        score: 0.25,
                        score_yesterday: 0.375,
                        score_last_period: 0,
                        score_change: -0.125
                      }
                    ]
                  end
                end
              end

              context 'when counting sign ups' do
                let(:event_id) { signed_up.id }

                let(:lookback) { 0 }

                it 'is a list of groups' do
                  expect(subject).to eq [
                    {
                      id: 1,
                      name: nil,
                      count: 1,
                      score: 0.375,
                      score_yesterday: 0.3125,
                      score_last_period: 0.125,
                      score_change: 0.0625
                    },
                    {
                      id: 2,
                      name: nil,
                      count: 1,
                      score: 0.25,
                      score_yesterday: 0.375,
                      score_last_period: 0,
                      score_change: -0.125
                    },
                    {
                      id: 3,
                      name: nil,
                      count: 1,
                      score: 1.0,
                      score_yesterday: 1.0,
                      score_last_period: 1.0,
                      score_change: 0.0
                    }
                  ]
                end
              end
            end
          end
        end
      end
    end
  end
end
