require 'rails_helper'

RSpec.describe Query::Groups do
  let(:profile) { fixtures.profile(1) }

  describe 'activations' do
    let!(:user1) { fixtures.user('123') }
    let!(:user2) { fixtures.user('456') }
    let!(:user3) { fixtures.user('789') }

    let!(:group1) { fixtures.group('acme', 1).users(user1) }
    let!(:group2) { fixtures.group('xyz', 2).users(user2, user3) }
    let!(:group3) { fixtures.group('abc', 3) }

    let(:product) { create(:product) }
    let!(:score) { create(:score, product: product, id: profile.id) }

    subject do
      factory.groups(
        profile_id: profile.id,
        activation_factory: ActivationFactory.new(product),
        respect_blacklist: false,
        include: { id: true, activation_steps: true, activation_rate: true }
      )
        .map(&:symbolize_keys)
    end

    let(:no_activation_results) do
      [
        { id: 1, activation_rate: 0.0 },
        { id: 2, activation_rate: 0.0 },
        { id: 3, activation_rate: 0.0 }
      ]
    end

    context 'when there are no activations' do
      it 'is a list of groups that are not activated' do
        expect(subject).to eq no_activation_results
      end
    end

    context 'when there are activations' do
      let(:scope) { 'account' }

      let(:steps) do
        [
          { type: 'event', event: 'visited_site' },
          { type: 'event', event: 'ran_report' }
        ]
      end

      let!(:activation) do
        create(:activation, score: score, scope: scope, steps: steps)
      end

      context 'when no groups have done any steps' do
        it 'is a list of groups that are not activated' do
          expect(subject).to eq [
               {
                 id: 1,
                 activation_step_0: 0,
                 activation_step_1: 0,
                 activation_rate: 0.0
               },
               {
                 id: 2,
                 activation_step_0: 0,
                 activation_step_1: 0,
                 activation_rate: 0.0
               },
               {
                 id: 3,
                 activation_step_0: 0,
                 activation_step_1: 0,
                 activation_rate: 0.0
               }
             ]
        end
      end

      context 'when groups have completed steps' do
        before do
          # group1
          user1.events_all_time(visited_site: 1)

          # group2
          user2.events_all_time(visited_site: 1)
          user3.events_all_time(ran_report: 1)
        end

        xit 'is a list of groups that are not activated' do
          expect(subject).to eq [
               {
                 id: 1,
                 activation_step_0: 1,
                 activation_step_1: 0,
                 activation_rate: 0.5
               },
               {
                 id: 2,
                 activation_step_0: 1,
                 activation_step_1: 1,
                 activation_rate: 1.0
               },
               {
                 id: 3,
                 activation_step_0: 0,
                 activation_step_1: 0,
                 activation_rate: 0.0
               }
             ]
        end
      end

      context 'when the activation is user-scoped' do
        let(:scope) { 'user' }

        it 'is ignored' do
          expect(subject).to eq no_activation_results
        end
      end
    end
  end

  describe 'score_changed' do
    let(:default_params) do
      {
        profile_id: profile.id,
        score_changed: true,
        include: { id: true, score_change: true }
      }
    end
    let(:group) { fixtures.group('acme') }
    let(:group_2) { fixtures.group('test') }
    let(:params) { default_params }
    let(:profile) { fixtures.profile(1) }

    subject { factory.groups(params).all }

    before { group.calculations(profile, { score: 1.0, score_change: -0.5 }) }

    it 'only returns groups with a score change' do
      is_expected.to eq [{ 'id' => group.id, 'score_change' => -0.5 }]
    end
  end

  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    describe '#groups' do
      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }
      let(:options) { {} }

      let(:results) do
        factory.groups(
          profile_only: true,
          profile_id: profile.id,
          group_id: options[:group_id],
          respect_group_blacklist: options[:group_id].nil?,
          segment_id: options[:segment_id],
          active: options[:active_groups],
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          timezone: 'UTC',
          include: {
            id: true,
            tracking_id: true,
            name: true,
            total_users: true,
            active_users: true,
            active_user_percentage: true,
            segments: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          },
          order_by: options[:by] || 'score',
          desc: options[:order].nil? || options[:order].casecmp('desc').zero?,
          limit: options[:limit] || 50,
          offset: options[:offset] || 0
        )
          .all
      end

      subject { results.map(&:symbolize_keys) }

      context 'when there are no groups' do
        it_behaves_like :no_results
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('xyz', id = 2) }
        let!(:group3) { fixtures.group('abc', id = 3) }

        context 'when there are no users' do
          it_behaves_like :no_results
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123', id = 1) }
          let!(:user2) { fixtures.user('456', id = 2) }
          let!(:user3) { fixtures.user('789', id = 3) }
          let!(:user4) { fixtures.user('000', id = 4) }
          let!(:user5) { fixtures.user('023', id = 5) }
          let!(:user6) { fixtures.user('045', id = 6) }

          context 'when the users do not belong to groups' do
            it_behaves_like :no_results
          end

          context 'when the users belong to groups' do
            before do
              group1.users(user1, user2, user3, user5)
              group2.users(user4)
              group3.users(user6)
            end

            context 'when the users are inactive' do
              context 'when the users do not belong to the profile' do
                it_behaves_like :no_results
              end

              context 'when users belong to the profile' do
                before do
                  user1.profiles(profile)
                  user2.profiles(profile)
                  user3.profiles(profile)
                  user4.profiles(profile)
                  user5.profiles(profile)
                  user6.profiles(profile)
                end

                context 'when the users are inactive' do
                  it 'is a list of groups' do
                    expect(subject).to eq [
                         {
                           id: 1,
                           name: nil,
                           score: 0.0,
                           score_yesterday: 0.0,
                           score_last_period: 0.0,
                           score_change: 0.0,
                           total_users: 4,
                           active_users: 0,
                           active_user_percentage: 0.0,
                           tracking_id: 'acme',
                           segments: nil
                         },
                         {
                           id: 2,
                           name: nil,
                           score: 0.0,
                           score_yesterday: 0.0,
                           score_last_period: 0.0,
                           score_change: 0.0,
                           total_users: 1,
                           active_users: 0,
                           active_user_percentage: 0.0,
                           tracking_id: 'xyz',
                           segments: nil
                         },
                         {
                           id: 3,
                           name: nil,
                           score: 0.0,
                           score_yesterday: 0.0,
                           score_last_period: 0.0,
                           score_change: 0.0,
                           total_users: 1,
                           active_users: 0,
                           active_user_percentage: 0.0,
                           tracking_id: 'abc',
                           segments: nil
                         }
                       ]
                  end

                  context 'when the groups have a name' do
                    subject { results.map { |row| row['name'] } }

                    before do
                      group1.traits(name: 'ACME')
                      group2.traits(name: 'xyz')

                      user1.traits(account_name: 'acme inc.')
                      user4.traits(account_name: 'XYZ corporation')
                    end

                    context 'when using a group-scoped trait' do
                      it 'retrieves the correct name' do
                        expect(subject).to eq ['ACME', 'xyz', nil]
                      end
                    end

                    context 'when using a user-scoped trait' do
                      let(:display_trait) { 'account_name' }
                      let(:trait_scope) { 'user' }

                      it 'retrieves the correct name' do
                        expect(subject).to eq [
                             'acme inc.',
                             'XYZ corporation',
                             nil
                           ]
                      end
                    end
                  end
                end

                context 'when the users are active' do
                  before do
                    user1.calculations(
                      profile,
                      raw_score: 1_400,
                      score: 0.25,
                      score_yesterday: 0.5,
                      score_last_period: 0.0,
                      score_change: -0.25
                    )
                    user2.calculations(
                      profile,
                      raw_score: 1_200,
                      score: 0.75,
                      score_yesterday: 0.25,
                      score_last_period: 0.25,
                      score_change: 0.5
                    )
                    user3.calculations(
                      profile,
                      raw_score: 0,
                      score: 0.0,
                      score_yesterday: 0.0,
                      score_last_period: 0.25,
                      score_change: 0.0
                    )
                    user4.calculations(
                      profile,
                      raw_score: 1_400,
                      score: 0.125,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: -0.125
                    )

                    group1.calculations(
                      profile,
                      score: 0.5,
                      score_yesterday: 0.375,
                      score_last_period: 0.25,
                      score_change: 0.125
                    )
                    group2.calculations(
                      profile,
                      score: 0.125,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: 0.125
                    )

                    group1.segment(profile, 23).segment(profile, 45)

                    group3.segment(profile, 23)
                  end

                  let(:group1_row) do
                    {
                      id: 1,
                      name: nil,
                      score: 0.5,
                      score_yesterday: 0.375,
                      score_last_period: 0.25,
                      score_change: 0.125,
                      total_users: 4,
                      active_users: 2,
                      active_user_percentage: 0.5,
                      tracking_id: 'acme',
                      segments: '23,45'
                    }
                  end

                  let(:group2_row) do
                    {
                      id: 2,
                      name: nil,
                      score: 0.125,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: 0.125,
                      total_users: 1,
                      active_users: 1,
                      active_user_percentage: 1.0,
                      tracking_id: 'xyz',
                      segments: nil
                    }
                  end

                  let(:group3_row) do
                    {
                      id: 3,
                      name: nil,
                      score: 0.0,
                      score_yesterday: 0.0,
                      score_last_period: 0.0,
                      score_change: 0.0,
                      total_users: 1,
                      active_users: 0,
                      active_user_percentage: 0.0,
                      tracking_id: 'abc',
                      segments: '23'
                    }
                  end

                  it 'is a list of groups' do
                    expect(subject).to eq [group1_row, group2_row, group3_row]
                  end

                  context 'when selecting a subset of groups' do
                    context 'when selecting one group' do
                      let(:options) { { group_id: 2 } }

                      it 'is the group' do
                        expect(subject).to eq [group2_row]
                      end
                    end

                    context 'when selecting multiple groups' do
                      let(:options) { { group_id: [1, 2] } }

                      it 'is the groups' do
                        expect(subject).to eq [group1_row, group2_row]
                      end

                      context 'when a group is blacklisted' do
                        before { group1.blacklist }

                        it 'is included' do
                          expect(subject).to eq [group1_row, group2_row]
                        end
                      end
                    end
                  end

                  context 'when including only active groups' do
                    let(:options) { { active_groups: true } }

                    it 'is a list of active groups' do
                      expect(subject).to eq [group1_row, group2_row]
                    end
                  end

                  context 'when only including groups in a segment' do
                    let(:options) { { segment_id: 23 } }

                    it 'is a list of groups in the segment' do
                      expect(subject).to eq [group1_row, group3_row]
                    end
                  end

                  context 'when paginating results' do
                    let(:limit) { 2 }

                    let(:options) { { limit: limit, offset: offset } }

                    context 'when starting at zero' do
                      let(:offset) { 0 }

                      it 'is the correct subset of results' do
                        expect(subject).to eq [group1_row, group2_row]
                      end
                    end

                    context 'when starting at one' do
                      let(:offset) { 1 }

                      it 'is the correct subset of results' do
                        expect(subject).to eq [group2_row, group3_row]
                      end
                    end
                  end

                  context 'when a user is blacklisted' do
                    before { user4.blacklist }

                    it 'is omitted from results' do
                      expect(subject).to eq [group1_row, group3_row]
                    end
                  end

                  context 'when a group is blacklisted' do
                    before { group2.blacklist }

                    it 'is omitted from results' do
                      expect(subject).to eq [group1_row, group3_row]
                    end
                  end

                  context 'when sorting results by a custom field' do
                    let(:options) { { by: by, order: order } }

                    context 'when sorting by active users' do
                      let(:by) { 'active_users' }

                      context 'when sorting in ascending order' do
                        let(:order) { 'ASC' }

                        it 'is results in the correct sorted order' do
                          expect(subject).to eq [
                               group3_row,
                               group2_row,
                               group1_row
                             ]
                        end
                      end

                      context 'when sorting in descending order' do
                        let(:order) { 'DESC' }

                        it 'is results in the correct sorted order' do
                          expect(subject).to eq [
                               group1_row,
                               group2_row,
                               group3_row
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
      end
    end

    describe '#group_search' do
      let(:query) { '' }
      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }
      let(:limit) { 10 }

      let(:results) do
        factory.groups(
          profile_only: false,
          profile_id: profile.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          respect_blacklist: false,
          matches: query,
          timezone: 'UTC',
          include: {
            id: true,
            tracking_id: true,
            name: true,
            active_users: true,
            score: true
          },
          order_by: 'score',
          desc: true,
          limit: limit
        )
          .all
      end

      subject { results.map(&:symbolize_keys) }

      context 'when there are no groups' do
        it_behaves_like :no_results
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('xyz', id = 2) }
        let!(:group3) { fixtures.group('abc', id = 3) }

        context 'when there are users' do
          let!(:user1) { fixtures.user('123', id = 1) }
          let!(:user2) { fixtures.user('456', id = 2) }
          let!(:user3) { fixtures.user('789', id = 3) }
          let!(:user4) { fixtures.user('000', id = 4) }
          let!(:user5) { fixtures.user('023', id = 5) }
          let!(:user6) { fixtures.user('045', id = 6) }

          context 'when the users belong to groups' do
            before do
              group1.users(user1, user2, user3, user5)
              group2.users(user4)
              group3.users(user6)
            end

            context 'when the users are inactive' do
              context 'when users belong to the profile' do
                before do
                  user1.profiles(profile)
                  user2.profiles(profile)
                  user3.profiles(profile)
                  user4.profiles(profile)
                  user5.profiles(profile)
                  user6.profiles(profile)
                end

                context 'when the users are inactive' do
                  it 'is a list of groups' do
                    expect(subject).to eq [
                         {
                           id: 1,
                           tracking_id: 'acme',
                           name: nil,
                           active_users: 0,
                           score: 0.0
                         },
                         {
                           id: 2,
                           tracking_id: 'xyz',
                           name: nil,
                           active_users: 0,
                           score: 0.0
                         },
                         {
                           id: 3,
                           tracking_id: 'abc',
                           name: nil,
                           active_users: 0,
                           score: 0.0
                         }
                       ]
                  end

                  context 'when the groups have a name' do
                    subject { results.map { |row| row['name'] } }

                    before do
                      group1.traits(name: 'ACME')
                      group2.traits(name: 'xyz')

                      user1.traits(account_name: 'acme inc.')
                      user4.traits(account_name: 'XYZ corporation')
                    end

                    context 'when using a group-scoped trait' do
                      it 'retrieves the correct name' do
                        expect(subject).to eq ['ACME', 'xyz', nil]
                      end
                    end

                    context 'when using a user-scoped trait' do
                      let(:display_trait) { 'account_name' }
                      let(:trait_scope) { 'user' }

                      it 'retrieves the correct name' do
                        expect(subject).to eq [
                             'acme inc.',
                             'XYZ corporation',
                             nil
                           ]
                      end

                      context 'when searching by name' do
                        let(:query) { 'acme INC' }

                        it 'is the expected subset of results' do
                          expect(subject).to eq ['acme inc.']
                        end
                      end
                    end
                  end
                end

                context 'when the users are active' do
                  before do
                    user1.calculations(profile, score: 0.25)
                    user2.calculations(profile, score: 0.75)
                    user3.calculations(profile, score: 0.0)
                    user4.calculations(profile, score: 0.125)

                    group1.calculations(profile, score: 0.5)
                    group2.calculations(profile, score: 0.125)
                  end

                  let(:group1_row) do
                    {
                      id: 1,
                      tracking_id: 'acme',
                      name: nil,
                      active_users: 2,
                      score: 0.5
                    }
                  end

                  let(:group2_row) do
                    {
                      id: 2,
                      tracking_id: 'xyz',
                      name: nil,
                      active_users: 1,
                      score: 0.125
                    }
                  end

                  let(:group3_row) do
                    {
                      id: 3,
                      tracking_id: 'abc',
                      name: nil,
                      active_users: 0,
                      score: 0.0
                    }
                  end

                  it 'is a list of groups' do
                    expect(subject).to eq [group1_row, group2_row, group3_row]
                  end

                  context 'when searching by tracking ID' do
                    context 'when one group matches' do
                      let(:query) { 'ABc' }

                      it 'is the expected subset of results' do
                        expect(subject).to eq [group3_row]
                      end
                    end

                    context 'when multiple groups match' do
                      let(:query) { 'A' }

                      it 'is the expected subset of results' do
                        expect(subject).to eq [group1_row, group3_row]
                      end
                    end

                    context 'when no groups match' do
                      let(:query) { 'foobarbaz' }

                      it_behaves_like :no_results
                    end
                  end

                  context 'when limiting results' do
                    let(:limit) { 2 }

                    it 'is the correct subset of results' do
                      expect(subject).to eq [group1_row, group2_row]
                    end
                  end

                  context 'when a user is blacklisted' do
                    before { user4.blacklist }

                    it 'is included in results' do
                      expect(subject).to eq [group1_row, group2_row, group3_row]
                    end
                  end

                  context 'when a group is blacklisted' do
                    before { group2.blacklist }

                    it 'is included in results' do
                      expect(subject).to eq [group1_row, group2_row, group3_row]
                    end
                  end
                end
              end
            end
          end
        end
      end
    end

    describe '#group_adoption_rate' do
      let(:lookback) { 7 }

      subject do
        factory.groups(
          profile_only: false,
          profile_id: profile.id,
          group_id: group.id,
          adoption_lookback: lookback,
          timezone: 'UTC',
          respect_group_blacklist: false,
          include: {
            scoring_profile_events: true,
            overall_scored_events: true,
            recently_scored_events: true,
            adoption_rate_overall: true,
            adoption_rate_recent: true
          }
        )
          .first
          &.symbolize_keys
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it 'is empty' do
          expect(subject).to be_nil
        end

        context 'when the group exists and is active' do
          let(:group) { fixtures.group('acme') }

          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('789') }

          context 'when the group has no users' do
            it 'is a set of zero counts' do
              expect(subject).to eq(
                scoring_profile_events: 0,
                overall_scored_events: 0,
                recently_scored_events: 0,
                adoption_rate_overall: 0.0,
                adoption_rate_recent: 0.0
              )
            end
          end

          context 'when the group has users' do
            before { group.users(user1, user2) }

            context 'when the users are inactive' do
              it 'is a set of zero counts' do
                expect(subject).to eq(
                  scoring_profile_events: 0,
                  overall_scored_events: 0,
                  recently_scored_events: 0,
                  adoption_rate_overall: 0.0,
                  adoption_rate_recent: 0.0
                )
              end
            end

            context 'when the users are active' do
              before do
                user1.events_by_day(page_view: [-1, -3, -8], signed_up: 0)
                  .events_all_time(page_view: 3, signed_up: 1)

                user2.events_by_day(ran_report: -8).events_all_time(
                  ran_report: 1
                )

                # not part of the group:
                user3.events_by_day(page_view: 0).events_all_time(page_view: 1)
              end

              context 'when the events are not scored events' do
                it 'is a set of zero counts' do
                  expect(subject).to eq(
                    scoring_profile_events: 0,
                    overall_scored_events: 0,
                    recently_scored_events: 0,
                    adoption_rate_overall: 0.0,
                    adoption_rate_recent: 0.0
                  )
                end
              end

              context 'when the events are scored events' do
                before do
                  profile.weights(
                    page_view: 1,
                    signed_up: 10,
                    ran_report: 100,
                    setup_integration: 1_000
                  )
                end

                context 'when lookback is one week' do
                  it 'is a set of counts' do
                    expect(subject).to eq(
                      adoption_rate_overall: 0.75,
                      adoption_rate_recent: 0.5,
                      overall_scored_events: 3,
                      recently_scored_events: 2, # page_view + signed_up
                      scoring_profile_events: 4
                    )
                  end
                end

                context 'when lookback is 30 days' do
                  let(:lookback) { 30 }

                  it 'is a set of counts' do
                    expect(subject).to eq(
                      adoption_rate_overall: 0.75,
                      adoption_rate_recent: 0.75,
                      overall_scored_events: 3,
                      recently_scored_events: 3, # page_view + signed_up + ran_report
                      scoring_profile_events: 4
                    )
                  end
                end

                context 'when lookback is today only' do
                  let(:lookback) { 0 }

                  it 'is a set of counts' do
                    expect(subject).to eq(
                      adoption_rate_overall: 0.75,
                      adoption_rate_recent: 0.25,
                      overall_scored_events: 3,
                      recently_scored_events: 1, # signed_up
                      scoring_profile_events: 4,
                    )
                  end

                  context 'when a user is blacklisted' do
                    before { user1.blacklist }

                    it 'is omitted from results' do
                      expect(subject).to eq(
                        scoring_profile_events: 4,
                        overall_scored_events: 1,
                        recently_scored_events: 0,
                        adoption_rate_overall: 0.25,
                        adoption_rate_recent: 0.0
                      )
                    end
                  end

                  context 'when the group is blacklisted' do
                    before { group.blacklist }

                    it 'is included in results' do
                      expect(subject).to eq(
                        scoring_profile_events: 4,
                        overall_scored_events: 3,
                        recently_scored_events: 1,
                        adoption_rate_overall: 0.75,
                        adoption_rate_recent: 0.25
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

    describe '#group_name' do
      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }

      subject do
        factory.groups(
          profile_only: false,
          group_id: group.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          respect_group_blacklist: false,
          include: { name: true }
        )
          .pluck_first('name')
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the group exists' do
        let(:group) { fixtures.group('111') }

        it 'is nil' do
          expect(subject).to be_nil
        end

        context 'when the group has a name trait' do
          before { group.traits(name: 'ACME') }

          it 'is the value of the trait' do
            expect(subject).to eq 'ACME'
          end

          context 'when the group has users' do
            before do
              fixtures.user('123').group(group).traits(
                company_name: 'acme inc.'
              )
              fixtures.user('456').group(group)
              fixtures.user('789').group(group)
            end

            context 'when the trait scope is group' do
              it 'is the value of the group trait' do
                expect(subject).to eq 'ACME'
              end
            end

            context 'when the trait scope is user' do
              let(:display_trait) { 'company_name' }
              let(:trait_scope) { 'user' }

              it 'is the value of the user trait' do
                expect(subject).to eq 'acme inc.'
              end

              context 'when a user is blacklisted' do
                before do
                  fixtures.user('123').blacklist
                  fixtures.user('456').traits(company_name: 'ACME INCORPORATED')
                end

                it 'is not included when determining name' do
                  expect(subject).to eq 'ACME INCORPORATED'
                end
              end
            end
          end
        end
      end
    end

    describe '#top_groups_by_event' do
      let(:lookback) { 7 }
      let(:limit) { 10 }

      let!(:page_view) { fixtures.event(:page_view) }
      let!(:signed_up) { fixtures.event(:signed_up) }

      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }

      let(:event_id) { page_view.id }

      let(:results) do
        factory.groups(
          profile_only: true,
          profile_id: profile.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          event_id: event_id,
          event_lookback: lookback,
          timezone: 'UTC',
          include: {
            id: true,
            name: true,
            event_count: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          },
          order_by: 'event_count',
          desc: true,
          limit: limit
        )
          .all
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
          let!(:user1) do
            fixtures.user('123').profiles(profile).traits(email: 'foo@bar.com')
          end
          let!(:user2) { fixtures.user('456').profiles(profile) }
          let!(:user3) { fixtures.user('000').profiles(profile) }
          let!(:user4) { fixtures.user('012').profiles(profile) }
          let!(:user5) { fixtures.user('034').profiles(profile) }

          context 'when the users are inactive' do
            it_behaves_like :no_results
          end

          context 'when the users are active' do
            before do
              user1.events_by_day(page_view: [0, -1, -3, -8], signed_up: 0)
                .calculations(
                profile.id,
                raw_score: 1_200,
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              )

              user2.events_by_day(page_view: -1).calculations(
                profile.id,
                raw_score: 1_000,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              )

              user3.events_by_day(page_view: [-1, -2, -3], signed_up: 0)
                .calculations(
                profile.id,
                raw_score: 1_000,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              )

              user4.events_by_day(signed_up: 0).calculations(
                profile.id,
                raw_score: 2_000,
                score: 1.0,
                score_yesterday: 1.0,
                score_last_period: 1.0,
                score_change: 0.0
              )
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

                  group1.calculations(
                    profile,
                    score: 0.375,
                    score_yesterday: 0.3125,
                    score_last_period: 0.125,
                    score_change: 0.0625
                  )
                  group2.calculations(
                    profile,
                    score: 0.25,
                    score_yesterday: 0.375,
                    score_last_period: 0.0,
                    score_change: -0.125
                  )
                  group3.calculations(
                    profile,
                    score: 1.0,
                    score_yesterday: 1.0,
                    score_last_period: 1.0,
                    score_change: 0.0
                  )
                end

                context 'when counting page views' do
                  let(:event_id) { page_view.id }

                  it 'is a list of groups with count > 0' do
                    expect(subject).to eq [
                         {
                           id: 1,
                           name: nil,
                           event_count: 4,
                           score: 0.375,
                           score_yesterday: 0.3125,
                           score_last_period: 0.125,
                           score_change: 0.0625
                         },
                         {
                           id: 2,
                           name: nil,
                           event_count: 3,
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
                        expect(subject).to eq %w[ACME xyz]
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
                             event_count: 1,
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
                             event_count: 4,
                             score: 0.375,
                             score_yesterday: 0.3125,
                             score_last_period: 0.125,
                             score_change: 0.0625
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
                             event_count: 3,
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
                           event_count: 1,
                           score: 0.375,
                           score_yesterday: 0.3125,
                           score_last_period: 0.125,
                           score_change: 0.0625
                         },
                         {
                           id: 2,
                           name: nil,
                           event_count: 1,
                           score: 0.25,
                           score_yesterday: 0.375,
                           score_last_period: 0.0,
                           score_change: -0.125
                         },
                         {
                           id: 3,
                           name: nil,
                           event_count: 1,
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

    describe '#count_active_users_for_group' do
      subject do
        factory.groups(
          profile_only: false,
          profile_id: profile.id,
          group_id: group.id,
          respect_group_blacklist: false,
          timezone: 'UTC',
          include: { active_users: true }
        )
          .pluck_first('active_users')
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the group exists' do
        let!(:group) { fixtures.group('acme') }

        context 'when the group has no users' do
          it 'is zero' do
            expect(subject).to eq 0
          end
        end

        context 'when the group has users' do
          let!(:user1) { fixtures.user('123').group(group) }
          let!(:user2) { fixtures.user('456').group(group) }
          let!(:user3) { fixtures.user('789').group(group) }

          context 'when the users are not part of the profile' do
            it 'is zero' do
              expect(subject).to eq 0
            end
          end

          context 'when the users are inactive' do
            it 'is the number of users' do
              expect(subject).to eq 0
            end
          end

          context 'when the users are active' do
            before do
              user1.profiles(profile).calculations(
                profile,
                raw_score: 1_000, score: 1.0
              )
              user2.profiles(profile).calculations(
                profile,
                raw_score: 500, score: 0.5
              )
            end

            it 'is the number of active users' do
              expect(subject).to eq 2
            end

            context 'when a user is blacklisted' do
              before { user1.blacklist }

              it 'is omitted' do
                expect(subject).to eq 1
              end
            end

            context 'when the group is blacklisted' do
              before { group.blacklist }

              it 'makes no difference' do
                expect(subject).to eq 2
              end
            end
          end
        end
      end
    end

    describe '#count_total_users_for_group' do
      subject do
        factory.groups(
          profile_only: false,
          profile_id: profile.id,
          group_id: group.id,
          respect_group_blacklist: false,
          include: { profile_users: true }
        )
          .pluck_first('profile_users')
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the group exists' do
        let!(:group) { fixtures.group('acme') }

        context 'when the group has no users' do
          it 'is zero' do
            expect(subject).to eq 0
          end
        end

        context 'when the group has users' do
          let!(:user1) { fixtures.user('123').group(group) }
          let!(:user2) { fixtures.user('456').group(group) }
          let!(:user3) { fixtures.user('789').group(group) }

          context 'when the users are not part of the profile' do
            it 'is zero' do
              expect(subject).to eq 0
            end
          end

          context 'when the users are part of the profile' do
            before do
              user1.profiles(profile)
              user3.profiles(profile)
            end

            context 'when the users are inactive' do
              it 'is the number of users' do
                expect(subject).to eq 2
              end

              context 'when a user is blacklisted' do
                before { user1.blacklist }

                it 'is omitted' do
                  expect(subject).to eq 1
                end
              end

              context 'when the group is blacklisted' do
                before { group.blacklist }

                it 'makes no difference' do
                  expect(subject).to eq 2
                end
              end
            end
          end
        end
      end
    end

    describe '#group_first_seen' do
      subject do
        factory.groups(
          profile_only: false,
          respect_group_blacklist: false,
          group_id: group.id,
          include: { first_seen: true }
        )
          .pluck_first('first_seen')
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the group exists' do
        let!(:group) { fixtures.group('acme') }

        context 'when the group has no users' do
          it 'is nil' do
            expect(subject).to be_nil
          end

          context 'when the group has the created_at trait' do
            before { group.traits(created_at: '2018-12-29T00:12:58Z') }

            it 'is the timestamp' do
              expect(subject).to eq 1_546_042_378_000
            end
          end
        end

        context 'when the group has users' do
          let!(:user1) { fixtures.user('123').group(group) }
          let!(:user2) { fixtures.user('456').group(group) }
          let!(:user3) { fixtures.user('789').group(group) }

          context 'when the users do not have the created at trait' do
            it 'is nil' do
              expect(subject).to be_nil
            end
          end

          context 'when the users have the created at trait' do
            before do
              user1.traits(created_at: '2017-01-01T00:00:00Z')
              user2.traits(created_at: '2019-01-01T00:00:00Z')
              user3.traits(created_at: '2018-01-01T00:00:00Z')
            end

            it 'is the time the first user was created at' do
              expect(subject).to eq 1_483_228_800_000
            end

            context 'when a group created_at trait is available' do
              before { group.traits(created_at: '2018-12-29T00:12:58Z') }

              it 'takes precedence' do
                expect(subject).to eq 1_546_042_378_000
              end
            end
          end
        end
      end
    end

    describe '#group_last_seen' do
      subject do
        factory.groups(
          profile_only: false,
          profile_id: profile.id,
          group_id: group.id,
          respect_group_blacklist: false,
          include: { last_seen: true }
        )
          .pluck_first('last_seen')
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the group exists' do
        let!(:group) { fixtures.group('acme') }

        context 'when the group was not seen recently' do
          it 'is nil' do
            expect(subject).to be_nil
          end
        end

        context 'when the group was seen recently' do
          before { group.calculations(profile, last_seen: -3) }

          it 'is the time the group was last active' do
            expect(subject).to eq Time.now.utc.to_date - 3.days
          end
        end
      end
    end

    describe '#top_accounts' do
      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }
      let(:limit) { 10 }

      let(:results) do
        factory.groups(
          profile_only: true,
          profile_id: profile.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          include: {
            id: true,
            name: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          },
          order_by: 'score',
          desc: true,
          limit: limit
        )
          .all
      end

      subject { results.map(&:symbolize_keys) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) do
          fixtures.user('foo@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 1_400,
            score: 0.25,
            score_yesterday: 0.5,
            score_last_period: 0.0,
            score_change: -0.25
          )
        end

        let!(:user2) do
          fixtures.user('bar@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 1_200,
            score: 0.75,
            score_yesterday: 0.25,
            score_last_period: 0.25,
            score_change: 0.5
          )
        end

        let!(:user3) do
          fixtures.user('qux@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 0,
            score: 0.0,
            score_yesterday: 0.0,
            score_last_period: 0.25,
            score_change: 0.0
          )
        end

        let!(:user4) do
          fixtures.user('abc@xyz.com').profiles(profile).calculations(
            profile,
            raw_score: 1_400,
            score: 0.125,
            score_yesterday: 0.0,
            score_last_period: 0.0,
            score_change: -0.125
          )
        end

        context 'when there are no groups' do
          it_behaves_like :no_results
        end

        context 'when there are groups' do
          let!(:group1) { fixtures.group('acme', id = 1) }
          let!(:group2) { fixtures.group('xyz', id = 2) }

          context 'when the groups have no users' do
            # note: top_accounts() only shows active accounts
            it_behaves_like :no_results
          end

          context 'when the groups have assigned users' do
            before do
              group1.users(user1, user2, user3)
              group2.users(user4)

              group1.calculations(
                profile,
                score: 0.5,
                score_yesterday: 0.375,
                score_last_period: 0.25,
                score_change: 0.125
              )
              group2.calculations(
                profile,
                score: 0.125,
                score_yesterday: 0.0,
                score_last_period: 0.0,
                score_change: 0.125
              )
            end

            context 'when the groups have no name' do
              it 'is a list of accounts where the name is nil' do
                expect(subject).to eq [
                     {
                       id: 1,
                       name: nil,
                       score: 0.5,
                       score_yesterday: 0.375,
                       score_last_period: 0.25,
                       score_change: 0.125
                     },
                     {
                       id: 2,
                       name: nil,
                       score: 0.125,
                       score_yesterday: 0.0,
                       score_last_period: 0.0,
                       score_change: 0.125
                     }
                   ]
              end
            end

            context 'when the groups have a name' do
              subject { results.map { |row| row['name'] } }

              before do
                group1.traits(name: 'ACME')
                group2.traits(name: 'xyz')

                user1.traits(account_name: 'acme inc.')
                user4.traits(account_name: 'XYZ corporation')
              end

              context 'when using a group-scoped trait' do
                it 'retrieves the correct name' do
                  expect(subject).to eq %w[ACME xyz]
                end
              end

              context 'when using a user-scoped trait' do
                let(:display_trait) { 'account_name' }
                let(:trait_scope) { 'user' }

                it 'retrieves the correct name' do
                  expect(subject).to eq ['acme inc.', 'XYZ corporation']
                end

                context 'when limiting results' do
                  let(:limit) { 1 }

                  it 'is the expected number of results' do
                    expect(subject).to eq ['acme inc.']
                  end
                end
              end
            end
          end
        end
      end
    end

    describe '#all_groups' do
      let(:lookback) { 7 }

      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }

      let(:segment_id) { 23 }

      subject do
        factory.groups(
          profile_only: true,
          profile_id: profile.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          timezone: 'UTC',
          include: {
            id: true,
            tracking_id: true,
            name: true,
            total_users: true,
            active_users: true,
            active_user_percentage: true,
            segments: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          }
        )
          .map(&:symbolize_keys)
      end

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) do
          fixtures.user('1234', id = 1).profiles(profile).traits(
            email: 'foo@acme.com'
          )
        end
        let!(:user2) do
          fixtures.user('5678', id = 2).profiles(profile).traits(
            email: 'bar@acme.com'
          )
        end
        let!(:user3) { fixtures.user('9999', id = 3).profiles(profile) }

        context 'when the users are not part of a group' do
          it_behaves_like :no_results
        end

        context 'when the users are part of groups' do
          let!(:group1) do
            fixtures.group('11', id = 5).traits(name: 'ACME').users(
              user1,
              user2
            )
          end
          let!(:group2) do
            fixtures.group('22', id = 6).traits(name: 'xyz').users(user3)
              .segment(profile, 1)
              .segment(profile, 2)
          end

          context 'when the users are inactive' do
            it 'is a list of groups' do
              expect(subject).to eq [
                   {
                     id: 5,
                     name: 'ACME',
                     tracking_id: '11',
                     score: 0.0,
                     score_yesterday: 0.0,
                     score_last_period: 0.0,
                     score_change: 0.0,
                     total_users: 2,
                     active_users: 0,
                     active_user_percentage: 0.0,
                     segments: nil
                   },
                   {
                     id: 6,
                     name: 'xyz',
                     tracking_id: '22',
                     score: 0.0,
                     score_yesterday: 0.0,
                     score_last_period: 0.0,
                     score_change: 0.0,
                     total_users: 1,
                     active_users: 0,
                     active_user_percentage: 0.0,
                     segments: '1,2'
                   }
                 ]
            end
          end

          context 'when the users are active' do
            before do
              user1.calculations(
                profile.id,
                raw_score: 1_200,
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              )
              user2.calculations(
                profile.id,
                raw_score: 1_000,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              )

              group1.calculations(
                profile.id,
                score: 0.375,
                score_yesterday: 0.3125,
                score_last_period: 0.125,
                score_change: 0.0625
              )
            end

            it 'is a list of groups' do
              expect(subject).to eq [
                   {
                     id: 5,
                     name: 'ACME',
                     tracking_id: '11',
                     score: 0.375,
                     score_yesterday: 0.3125,
                     score_last_period: 0.125,
                     score_change: 0.0625,
                     total_users: 2,
                     active_users: 2,
                     active_user_percentage: 1.0,
                     segments: nil
                   },
                   {
                     id: 6,
                     name: 'xyz',
                     tracking_id: '22',
                     score: 0.0,
                     score_yesterday: 0.0,
                     score_last_period: 0.0,
                     score_change: 0.0,
                     total_users: 1,
                     active_users: 0,
                     active_user_percentage: 0.0,
                     segments: '1,2'
                   }
                 ]
            end

            context 'when using a user-scoped name' do
              let(:display_trait) { 'account_name' }
              let(:trait_scope) { 'user' }

              before do
                user1.traits(account_name: 'acme co')
                user3.traits(account_name: 'xyz inc.')
              end

              it 'is a list of groups' do
                expect(subject).to eq [
                     {
                       id: 5,
                       name: 'acme co',
                       tracking_id: '11',
                       score: 0.375,
                       score_yesterday: 0.3125,
                       score_last_period: 0.125,
                       score_change: 0.0625,
                       total_users: 2,
                       active_users: 2,
                       active_user_percentage: 1.0,
                       segments: nil
                     },
                     {
                       id: 6,
                       name: 'xyz inc.',
                       tracking_id: '22',
                       score: 0.0,
                       score_yesterday: 0.0,
                       score_last_period: 0.0,
                       score_change: 0.0,
                       total_users: 1,
                       active_users: 0,
                       active_user_percentage: 0.0,
                       segments: '1,2'
                     }
                   ]
              end
            end
          end
        end
      end
    end

    describe '#segments_by_group' do
      let(:some_other_profile) { fixtures.profile(profile.id + 1) }

      subject do
        factory.groups(
          profile_only: false,
          user_id: group.id,
          profile_id: profile.id,
          include: { segments: true }
        )
          .pluck_first('segments')
          .to_s
          .split(',')
          .map(&:to_i)
      end

      context 'when the group does not exist' do
        let(:group) { double(:group, id: 1) }

        it_behaves_like :no_results
      end

      context 'when the group exists' do
        let!(:group) { fixtures.group('1234') }

        context 'when the group is not part of any segments' do
          it_behaves_like :no_results
        end

        context 'when the group is part of one segment' do
          before { group.segment(profile, 1) }

          it 'is an array of segment IDs' do
            expect(subject).to eq [1]
          end
        end

        context 'when the group is part of multiple segments' do
          before do
            group.segment(profile, 1).segment(profile, 2).segment(profile, 3)
              .segment(some_other_profile, 4)
          end

          it 'is an array of segment IDs' do
            expect(subject).to eq [1, 2, 3]
          end
        end
      end
    end

    describe '#preview_account_segment' do
      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }
      let(:limit) { 10 }

      let(:subquery) { 'SELECT ? UNION ALL SELECT ?' }
      let(:subquery_args) { [1, 2] }

      let(:results) do
        factory.groups(
          profile_only: true,
          profile_id: profile.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          semijoin: subquery,
          semijoin_args: subquery_args,
          include: {
            id: true,
            name: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          },
          order_by: 'score',
          desc: true,
          limit: limit
        )
      end

      subject { results.map(&:symbolize_keys) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) do
          fixtures.user('foo@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 1_400,
            score: 0.25,
            score_yesterday: 0.5,
            score_last_period: 0.0,
            score_change: -0.25
          )
        end

        let!(:user2) do
          fixtures.user('bar@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 1_200,
            score: 0.75,
            score_yesterday: 0.25,
            score_last_period: 0.25,
            score_change: 0.5
          )
        end

        let!(:user3) do
          fixtures.user('qux@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 0,
            score: 0.0,
            score_yesterday: 0.0,
            score_last_period: 0.25,
            score_change: 0.0
          )
        end

        let!(:user4) do
          fixtures.user('abc@xyz.com').profiles(profile).calculations(
            profile,
            raw_score: 1_400,
            score: 0.125,
            score_yesterday: 0.0,
            score_last_period: 0.0,
            score_change: -0.125
          )
        end

        context 'when there are no groups' do
          it_behaves_like :no_results
        end

        context 'when there are groups' do
          let!(:group1) { fixtures.group('acme', id = 1) }
          let!(:group2) { fixtures.group('xyz', id = 2) }

          context 'when the groups have no users' do
            it_behaves_like :no_results
          end

          context 'when the groups have assigned users' do
            before do
              group1.users(user1, user2, user3)
              group2.users(user4)

              group1.calculations(
                profile,
                score: 0.5,
                score_yesterday: 0.375,
                score_last_period: 0.25,
                score_change: 0.125
              )
              group2.calculations(
                profile,
                score: 0.125,
                score_yesterday: 0.0,
                score_last_period: 0.0,
                score_change: 0.125
              )
            end

            context 'when the groups have no name' do
              it 'is a list of accounts where the name is nil' do
                expect(subject).to eq [
                     {
                       id: 1,
                       name: nil,
                       score: 0.5,
                       score_yesterday: 0.375,
                       score_last_period: 0.25,
                       score_change: 0.125
                     },
                     {
                       id: 2,
                       name: nil,
                       score: 0.125,
                       score_yesterday: 0.0,
                       score_last_period: 0.0,
                       score_change: 0.125
                     }
                   ]
              end

              context 'when a subquery is used to filter groups' do
                let(:subquery) { 'SELECT 2' }
                let(:subquery_args) { nil }

                it 'is a subset of users' do
                  expect(subject).to eq [
                       {
                         id: 2,
                         name: nil,
                         score: 0.125,
                         score_yesterday: 0.0,
                         score_last_period: 0.0,
                         score_change: 0.125
                       }
                     ]
                end

                context 'when the subquery filters out all groups' do
                  let(:subquery) { 'SELECT 1000' }
                  let(:subquery_args) { nil }

                  it_behaves_like :no_results
                end
              end

              context 'when a user is blacklisted' do
                before { user4.blacklist }

                it 'is omitted from results' do
                  expect(subject).to eq [
                       {
                         id: 1,
                         name: nil,
                         score: 0.5,
                         score_yesterday: 0.375,
                         score_last_period: 0.25,
                         score_change: 0.125
                       }
                     ]
                end
              end

              context 'when a group is blacklisted' do
                before { group2.blacklist }

                it 'is omitted from results' do
                  expect(subject).to eq [
                       {
                         id: 1,
                         name: nil,
                         score: 0.5,
                         score_yesterday: 0.375,
                         score_last_period: 0.25,
                         score_change: 0.125
                       }
                     ]
                end
              end
            end

            context 'when the groups have a name' do
              subject { results.map { |row| row['name'] } }

              before do
                group1.traits(name: 'ACME')
                group2.traits(name: 'xyz')

                user1.traits(account_name: 'acme inc.')
                user4.traits(account_name: 'XYZ corporation')
              end

              context 'when using a group-scoped trait' do
                it 'retrieves the correct name' do
                  expect(subject).to eq %w[ACME xyz]
                end
              end

              context 'when using a user-scoped trait' do
                let(:display_trait) { 'account_name' }
                let(:trait_scope) { 'user' }

                it 'retrieves the correct name' do
                  expect(subject).to eq ['acme inc.', 'XYZ corporation']
                end

                context 'when limiting results' do
                  let(:limit) { 1 }

                  it 'is the expected number of results' do
                    expect(subject).to eq ['acme inc.']
                  end
                end
              end
            end
          end
        end
      end
    end

    describe '#search_globally_for_account' do
      let(:query) { '' }
      let(:display_trait) { 'name' }
      let(:trait_scope) { 'group' }
      let(:limit) { 10 }

      let(:results) do
        factory.groups(
          profile_only: true,
          profile_id: profile.id,
          name_trait: display_trait,
          name_trait_scope: trait_scope,
          respect_blacklist: false,
          matches: query,
          include: {
            id: true,
            name: true,
            score: true,
            score_yesterday: true,
            score_last_period: true,
            score_change: true
          },
          order_by: 'score',
          desc: true,
          limit: limit
        )
          .all
      end

      subject { results.map(&:symbolize_keys) }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) do
          fixtures.user('foo@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 1_400,
            score: 0.25,
            score_yesterday: 0.5,
            score_last_period: 0.0,
            score_change: -0.25
          )
        end

        let!(:user2) do
          fixtures.user('bar@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 1_200,
            score: 0.75,
            score_yesterday: 0.25,
            score_last_period: 0.25,
            score_change: 0.5
          )
        end

        let!(:user3) do
          fixtures.user('qux@acme.com').profiles(profile).calculations(
            profile,
            raw_score: 0,
            score: 0.0,
            score_yesterday: 0.0,
            score_last_period: 0.25,
            score_change: 0.0
          )
        end

        let!(:user4) do
          fixtures.user('abc@xyz.com').profiles(profile).calculations(
            profile,
            raw_score: 1_400,
            score: 0.125,
            score_yesterday: 0.0,
            score_last_period: 0.0,
            score_change: -0.125
          )
        end

        context 'when there are no groups' do
          it_behaves_like :no_results
        end

        context 'when there are groups' do
          let!(:group1) { fixtures.group('acme', id = 1) }
          let!(:group2) { fixtures.group('xyz', id = 2) }

          context 'when the groups have no users' do
            # note: search_globally_for_account() only shows active accounts
            it_behaves_like :no_results
          end

          context 'when the groups have assigned users' do
            before do
              group1.users(user1, user2, user3)
              group2.users(user4)
            end

            context 'when the groups have a name' do
              before do
                group1.traits(name: 'ACME')
                group2.traits(name: 'xyz')

                user1.traits(account_name: 'acme inc.')
                user4.traits(account_name: 'XYZ corporation')

                group1.calculations(
                  profile,
                  score: 0.5,
                  score_yesterday: 0.375,
                  score_last_period: 0.25,
                  score_change: 0.125
                )
                group2.calculations(
                  profile,
                  score: 0.125,
                  score_yesterday: 0.0,
                  score_last_period: 0.0,
                  score_change: 0.125
                )
              end

              context 'when using a group-scoped trait' do
                it 'is a list of accounts' do
                  expect(subject).to eq [
                       {
                         id: 1,
                         name: 'ACME',
                         score: 0.5,
                         score_yesterday: 0.375,
                         score_last_period: 0.25,
                         score_change: 0.125
                       },
                       {
                         id: 2,
                         name: 'xyz',
                         score: 0.125,
                         score_yesterday: 0.0,
                         score_last_period: 0.0,
                         score_change: 0.125
                       }
                     ]
                end
              end

              context 'when using a user-scoped trait' do
                let(:display_trait) { 'account_name' }
                let(:trait_scope) { 'user' }

                it 'is a list of accounts' do
                  expect(subject).to eq [
                       {
                         id: 1,
                         name: 'acme inc.',
                         score: 0.5,
                         score_yesterday: 0.375,
                         score_last_period: 0.25,
                         score_change: 0.125
                       },
                       {
                         id: 2,
                         name: 'XYZ corporation',
                         score: 0.125,
                         score_yesterday: 0.0,
                         score_last_period: 0.0,
                         score_change: 0.125
                       }
                     ]
                end

                context 'when limiting results' do
                  let(:limit) { 1 }

                  it 'is a list of accounts' do
                    expect(subject).to eq [
                         {
                           id: 1,
                           name: 'acme inc.',
                           score: 0.5,
                           score_yesterday: 0.375,
                           score_last_period: 0.25,
                           score_change: 0.125
                         }
                       ]
                  end
                end

                context 'when searching by account name' do
                  let(:query) { 'ACME' }

                  it 'is a list of accounts' do
                    expect(subject).to eq [
                         {
                           id: 1,
                           name: 'acme inc.',
                           score: 0.5,
                           score_yesterday: 0.375,
                           score_last_period: 0.25,
                           score_change: 0.125
                         }
                       ]
                  end
                end

                context 'when using a search term that is part of all account names' do
                  let(:query) { 'a' }

                  it 'is a list of accounts' do
                    expect(subject).to eq [
                         {
                           id: 1,
                           name: 'acme inc.',
                           score: 0.5,
                           score_yesterday: 0.375,
                           score_last_period: 0.25,
                           score_change: 0.125
                         },
                         {
                           id: 2,
                           name: 'XYZ corporation',
                           score: 0.125,
                           score_yesterday: 0.0,
                           score_last_period: 0.0,
                           score_change: 0.125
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

  describe 'frequency' do
    describe 'with a single event in the score lookback period and 2 in the previous one' do
      let(:default_params) do
        {
          group_id: group.id,
          lookback: score.lookback,
          profile_id: profile.id,
          include: { frequency: true }
        }
      end
      let(:group) { fixtures.group('acme') }
      let(:params) { default_params }
      let(:profile) { fixtures.profile(score.id) }
      let(:score) { create :score }
      let(:user) { fixtures.user(1).group(group) }

      before do
        fixtures.insert(
          :profile_users,
          { profile_id: profile.id, user_id: user.id }
        )
        user.events_by_day(visited_site: [-1, -7, -8, -14])
      end

      subject { factory.groups(params).first }

      it 'returns the active_days for this period' do
        is_expected.to match(a_hash_including('frequency' => '1/7'))
      end

      describe 'without a lookback parameter' do
        let(:params) { default_params.merge(lookback: nil) }

        it 'raises an error' do
          expect { subject }.to raise_error('a lookback is required')
        end
      end
    end
  end

  describe 'incomplete_steps' do
    let!(:activation) do
      create(:activation, score: score, scope: 'account', steps: steps)
    end
    let(:default_params) do
      {
        activation_factory: ActivationFactory.new(product),
        group_id: group.id,
        profile_id: profile.id,
        include: { incomplete_steps: true }
      }
    end
    let(:group) { fixtures.group('acme') }
    let(:params) { default_params }
    let(:product) { create(:product) }
    let(:profile) { fixtures.profile(score.id) }
    let(:score) { create :score, product: product }
    let(:steps) do
      [
        { type: 'event', event: 'visited_site' },
        { type: 'event', event: 'ran_report' },
        { type: 'property', property: 'has_trait' }
      ]
    end
    let!(:user) do
      fixtures.user(1).group(group).profiles(profile).events_all_time(
        visited_site: 1
      )
    end

    subject { factory.groups(params).first }

    it { expect(subject['incomplete_steps']).to eq 'ran_report,has_trait' }

    describe 'when no steps are completed' do
      let!(:user) { fixtures.user(1).group(group).profiles(profile) }

      it do
        expect(
          subject['incomplete_steps']
        ).to eq 'visited_site,ran_report,has_trait'
      end
    end

    describe 'when all steps are completed' do
      let(:steps) do
        [
          { type: 'event', event: 'visited_site' },
          { type: 'event', event: 'ran_report' }
        ]
      end

      let!(:user) do
        fixtures.user(1).group(group).profiles(profile).events_all_time(
          ran_report: 1, visited_site: 1
        )
      end

      it { expect(subject['incomplete_steps']).to eq '' }
    end
  end

  describe '->last_active_user_name' do
    let(:group) { fixtures.group('acme') }
    let(:params) do
      {
        group_id: group.id,
        profile_id: score.id,
        include: { last_active_user_name: true }
      }
    end
    let(:product) { create(:product) }
    let(:profile) { fixtures.profile(score.id) }
    let(:score) { create :score, product: product }
    let!(:first_user) do
      fixtures.user(1).group(group).profiles(profile).traits(name: 'First User')
        .calculations(profile.id, last_seen: -2)
    end

    let!(:last_user) do
      fixtures.user(1).group(group).profiles(profile).traits(name: 'Last User')
        .calculations(profile.id, last_seen: -1)
    end

    subject { factory.groups(params).first['last_active_user_name'] }

    it { should eq 'Last User' }
  end

  describe 'top_events_90_days' do
    let!(:user) { fixtures.user(1).group(group).profiles(profile) }
    let(:group) do
      fixtures.group('acme').calculations(
        profile,
        top_events_90_days: 'signed_up,page_view'
      )
    end
    let(:params) do
      { profile_id: score.id, include: { top_events_90_days: true } }
    end
    let(:profile) { fixtures.profile(score.id) }
    let(:score) { create :score }

    subject { factory.groups(params).first['top_events_90_days'] }

    it { should eq 'signed_up,page_view' }
  end

  describe 'top_events_all_time' do
    let(:group) { fixtures.group('acme') }
    let(:params) do
      { profile_id: score.id, include: { top_events_all_time: true } }
    end
    let(:product) { create(:product) }
    let(:profile) do
      fixtures.profile(score.id).weights(
        created: 1,
        deleted: 1,
        edited: 1,
        invited: 1,
        old_event: 100,
        page_view: 1,
        signed_up: 10
      )
    end
    let(:score) { create :score, product: product }
    let!(:user) do
      fixtures.user(1).group(group).profiles(profile).events_all_time(
        old_event: 1, page_view: 2, signed_up: 1
      )
    end

    subject { factory.groups(params).first['top_events_all_time'] }

    it { should eq 'page_view,old_event,signed_up' }

    describe 'with 6 events' do
      let!(:user) do
        fixtures.user(1).group(group).profiles(profile).events_all_time(
          created: 3,
          deleted: 1,
          edited: 4,
          invited: 1,
          page_view: 2,
          signed_up: 2
        )
      end

      it { should eq 'edited,created,page_view,signed_up,deleted' }
    end

    describe 'with no events' do
      let!(:user) { fixtures.user(1).group(group).profiles(profile) }

      it { should eq nil }
    end
  end

  describe 'filtering on steps' do
    let!(:activation) do
      create(:activation, score: score, scope: 'account', steps: steps)
    end
    let!(:group1) { fixtures.group('acme', 1).users(user1) }
    let!(:group2) { fixtures.group('xyz', 2).users(user2) }
    let!(:group3) { fixtures.group('abc', 3) }
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:user1) { fixtures.user('123').events_all_time(visited_site: 1) }
    let!(:user2) do
      fixtures.user('456').events_all_time(visited_site: 1, ran_report: 1)
    end
    let!(:user3) { fixtures.user('789') }
    let(:product) { create(:product) }
    let(:steps) do
      [
        { type: 'event', event: 'visited_site' },
        { type: 'event', event: 'ran_report' }
      ]
    end
    let(:steps_exclude) { nil }
    let(:steps_include) { nil }

    subject do
      factory.groups(
        profile_id: profile.id,
        activation_factory: ActivationFactory.new(product),
        steps_exclude: steps_exclude,
        steps_include: steps_include,
        include: { id: true, activation_rate: true }
      )
        .map(&:symbolize_keys)
    end

    describe 'when including a step' do
      let(:steps_include) { [0] }

      xit 'filters by that step' do
        should eq [
                    { activation_rate: 0.5, id: group1.id },
                    { activation_rate: 1.0, id: group2.id }
                  ]
      end
    end

    describe 'when including multiple steps' do
      let(:steps_include) { [0, 1] }

      xit { should eq [{ activation_rate: 1.0, id: group2.id }] }
    end

    describe 'when excluding a step' do
      let(:steps_exclude) { [1] }

      xit 'filters by that step' do
        should eq [
                    { activation_rate: 0.5, id: group1.id },
                    { activation_rate: 0.0, id: group3.id }
                  ]
      end
    end

    describe 'when excluding multiple steps' do
      let(:steps_exclude) { [0, 1] }

      xit { should eq [{ activation_rate: 0.0, id: group3.id }] }
    end

    describe 'filtering by activation_rate' do
      let(:activation_filter) { [1] }

      subject do
        factory.groups(
          activation_factory: ActivationFactory.new(product),
          activation_filter: activation_filter,
          order_by: :activation_rate,
          profile_id: profile.id,
          include: { id: true, activation_rate: true }
        )
          .map(&:symbolize_keys)
      end

      xit { should eq [{ activation_rate: 0.5, id: group1.id }] }

      describe 'with multiple activation_rates' do
        let(:activation_filter) { [0, 1] }

        xit do
          should eq [
                      { activation_rate: 0.5, id: group1.id },
                      { activation_rate: 0.0, id: group3.id }
                    ]
        end
      end
    end
  end

  describe 'with 2 active users' do
    let(:group) do
      fixtures.group('acme').calculations(
        profile,
        events_not_triggered: 'page_view,signed_up'
      )
    end
    let(:score) { create(:score, product: product) }
    let!(:user1) do
      fixtures.user('123', 3).calculations(
        profile,
        score: 0.2, score_change: 0.4
      )
        .calculations(another_profile, score: 1)
        .events_all_time(page_view: 1)
        .group(group)
        .profiles(profile, another_profile)
        .traits(email: 'another@example.com')
    end
    let!(:user2) do
      fixtures.user('456', 2).calculations(profile, score: 1, score_change: 0.3)
        .events_all_time(signed_up: 1)
        .group(group)
        .profiles(profile)
        .traits(name: 'Engaged User')
    end
    let!(:inactive_user) do
      fixtures.user('inactive', 1).calculations(
        profile,
        score_last_period: 1, score_change: -1
      )
        .group(group)
        .profiles(profile)
        .traits(name: 'Inactive')
    end
    let(:product) { create(:product) }
    let(:profile) { fixtures.profile(score.id) }
    let(:another_profile) { fixtures.profile('another') }

    describe 'most_engaged_user_name' do
      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: { id: true, most_engaged_user_name: true }
        )
          .map(&:symbolize_keys)
          .first[
          :most_engaged_user_name
        ]
      end

      it { should eq 'Engaged User' }
    end

    describe 'newly_active_user_list' do
      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: { newly_active_user_list: true }
        )
          .map(&:symbolize_keys)
          .first[
          :newly_active_user_list
        ]
      end

      xit { should eq 'another@example.com, Engaged User' }
    end

    describe 'newly_inactive_user_list' do
      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: { newly_inactive_user_list: true }
        )
          .map(&:symbolize_keys)
          .first[
          :newly_inactive_user_list
        ]
      end

      it { should eq 'Inactive' }
    end

    describe 'recently_engaged_user_list' do
      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: { recently_engaged_user_list: true }
        )
          .map(&:symbolize_keys)
          .first[
          :recently_engaged_user_list
        ]
      end

      it { should eq 'another@example.com,Engaged User' }
    end

    describe 'recently_disengaged_user_list' do
      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: { recently_disengaged_user_list: true }
        )
          .map(&:symbolize_keys)
          .first[
          :recently_disengaged_user_list
        ]
      end

      it { should eq 'Inactive' }
    end

    describe 'events_not_triggered' do
      subject do
        factory.groups(
          adoption_lookback: 7,
          group_id: group.id,
          profile_id: profile.id,
          include: { events_not_triggered: true }
        )
          .map(&:symbolize_keys)
          .first[
          :events_not_triggered
        ]
      end

      it { should eq 'page_view,signed_up' }
    end

    describe 'recently_engaged_events' do
      let!(:user1) do
        fixtures.user('123', 3).calculations(
          profile,
          score: 0.2, score_change: 0.4
        )
          .events_by_day(page_view: [0])
          .group(group)
          .profiles(profile)
      end

      let!(:weights) { profile.weights(page_view: 1, signed_up: 10) }

      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: { recently_engaged_events: true }
        )
          .map(&:symbolize_keys)
          .first[
          :recently_engaged_events
        ]
      end

      it { should eq 'page_view' }
    end

    describe 'most_engaging_events_not_used' do
      let!(:user1) do
        fixtures.user('123', 3).events_by_day(page_view: [0], signed_up: [-7])
          .group(group)
          .profiles(profile)
      end
      let!(:user2) do
        fixtures.user('456', 2).events_by_day(page_view: [0], signed_up: [-1])
          .group(another_group)
          .profiles(profile)
      end
      let!(:weights) { profile.weights(page_view: 1, signed_up: 10) }
      let(:another_group) { fixtures.group('another') }

      subject do
        factory.groups(
          group_id: group.id,
          lookback: score.lookback,
          profile_id: profile.id,
          include: { most_engaging_events_not_used: true }
        )
          .map(&:symbolize_keys)
          .first[
          :most_engaging_events_not_used
        ]
      end

      it { should eq 'signed_up' }
    end

    describe 'most_engaging_events_used' do
      let!(:user1) do
        fixtures.user('123', 3).events_by_day(example: [0]).group(group)
          .profiles(profile)
      end
      let!(:user2) do
        fixtures.user('456', 2).events_by_day(
          page_view: [0, -1], signed_up: [-1], example: [-7]
        )
          .group(another_group)
          .profiles(profile)
      end
      let!(:weights) do
        profile.weights(example: 10, page_view: 1, signed_up: 10)
      end
      let(:another_group) { fixtures.group('another') }

      subject do
        factory.groups(
          group_id: another_group.id,
          lookback: score.lookback,
          profile_id: profile.id,
          include: { most_engaging_events_used: true }
        )
          .map(&:symbolize_keys)
          .first[
          :most_engaging_events_used
        ]
      end

      it { should eq 'signed_up,page_view' }
    end
  end

  describe 'score_change_percentage_7d' do
    let!(:group) do
      fixtures.group('test').calculations(profile, score: 0.3)
        .calculations_over_time(profile, { days_ago: -7, score: 0.2 })
    end
    let!(:user) { fixtures.user('1').group(group).profiles(profile) }

    subject do
      factory.groups(
        profile_id: profile.id, include: { score_change_percentage_7d: true }
      )
        .all
    end

    it { should eq [{ 'score_change_percentage_7d' => 0.5000000372529024 }] }
  end

  describe 'score_change_percentage_30d' do
    let!(:group) do
      fixtures.group('test').calculations(profile, score: 0.3)
        .calculations_over_time(profile, { days_ago: -30, score: 0.2 })
    end
    let!(:user) { fixtures.user('1').group(group).profiles(profile) }

    subject do
      factory.groups(
        profile_id: profile.id, include: { score_change_percentage_30d: true }
      )
        .all
    end

    it { should eq [{ 'score_change_percentage_30d' => 0.5000000372529024 }] }
  end

  describe 'event_usage_decreased' do
    let!(:group) do
      fixtures.group('test').calculations(
        profile,
        event_usage_decreased: 'page_view,visited_site'
      )
    end

    subject do
      factory.groups(
        profile_id: profile.id, include: { event_usage_decreased: true }
      )
        .all
    end

    it { should eq [{ 'event_usage_decreased' => 'page_view,visited_site' }] }
  end

  describe 'event_usage_increased' do
    let!(:group) do
      fixtures.group('test').calculations(
        profile,
        event_usage_increased: 'page_view,visited_site'
      )
    end

    subject do
      factory.groups(
        profile_id: profile.id, include: { event_usage_increased: true }
      )
        .all
    end

    it { should eq [{ 'event_usage_increased' => 'page_view,visited_site' }] }
  end

  describe '#display_name' do
    let!(:group) { fixtures.group('test') }

    subject do
      factory.groups(
        name_trait: :name,
        name_trait_scope: :group,
        include: { display_name: true }
      )
        .first
    end

    it { should eq({ 'display_name' => 'No Name (test)' }) }

    describe 'when a name trait is present' do
      let!(:group) { fixtures.group('test').traits(name: 'Example') }

      it { should eq({ 'display_name' => 'Example' }) }
    end

    describe 'scoped by user' do
      let!(:user) do
        fixtures
          .user('test')
          .group(group)
          .traits('company.name' => 'Example')
      end

      subject do
        factory.groups(
          name_trait: 'company.name',
          name_trait_scope: :user,
          include: { display_name: true }
        ).first
      end

      it { should eq({ 'display_name' => 'Example' }) }
    end
  end

  describe '#owner_name' do
    let!(:group) { fixtures.group('test') }

    subject { factory.groups(include: { owner_name: true }).first }

    it { should eq({ 'owner_name' => 'No Owner' }) }

    describe 'when a name trait is present' do
      let!(:group) do
        fixtures.group('test').traits(owner_name: 'Example')
      end

      it { should eq({ 'owner_name' => 'Example' }) }
    end

    describe 'with a custom name trait' do
      let!(:group) do
        fixtures.group('test').traits(hubspot_owner_name: 'Example')
      end

      subject do
        factory.groups(
          owner_name_trait: :hubspot_owner_name,
          include: { owner_name: true }
        )
          .first
      end

      it { should eq({ 'owner_name' => 'Example' }) }
    end
  end

  describe '#owner_email' do
    let!(:group) { fixtures.group('test') }

    subject { factory.groups(include: { owner_email: true }).first }

    it { should eq({ 'owner_email' => nil }) }

    describe 'when an email trait is present' do
      let!(:group) do
        fixtures.group('test').traits(owner_email: 'test@example.com')
      end

      it { should eq({ 'owner_email' => 'test@example.com' }) }
    end

    describe 'with a custom email trait' do
      let!(:group) do
        fixtures.group('test').traits(hubspot_owner_email: 'hubspot@example.com')
      end

      subject do
        factory.groups(
          owner_email_trait: :hubspot_owner_email,
          include: { owner_email: true }
        )
          .first
      end

      it { should eq({ 'owner_email' => 'hubspot@example.com' }) }
    end
  end

  describe 'contact_email' do
    describe 'by custom filter' do
      let!(:high_score_user) do
        fixtures
          .user(1)
          .group(group)
          .profiles(profile)
          .traits(email: 'hawaiian@example.com', city: 'Honolulu')
      end
      let!(:low_score_user) do
        fixtures
          .user(2)
          .group(group)
          .profiles(profile)
          .traits(email: 'candian@example.com', city: 'Toronto')
      end
      let!(:low_score_user) do
        fixtures
          .user(3)
          .group(group)
          .profiles(profile)
          .traits(email: 'californian@example.com', city: 'San Diego')
      end
      let(:group) { fixtures.group('test') }

      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: {
            contact_email: :custom
          },
          contact_email_filter: {
            operands: [
              {
                comparison_mode: "contains",
                comparison_string: "san",
                negate: false,
                property: "city",
                type: "property"
              },
            ],
            type: 'or'
          }
        ).map(&:symbolize_keys).first[:contact_email]
      end

      it { should eq 'californian@example.com' }
    end
    describe 'by highest score' do
      let!(:high_score_user) do
        fixtures
          .user('high', 1)
          .calculations(profile, { score: 0.5 })
          .group(group)
          .profiles(profile)
          .traits(email: 'highest@example.com')
      end
      let!(:low_score_user) do
        fixtures
          .user('low', 2)
          .calculations(profile, { score: 0.2 })
          .group(group)
          .profiles(profile)
          .traits(email: 'lowest@example.com')
      end
      let(:group) { fixtures.group('test') }

      subject do
        factory.groups(
          group_id: group.id,
          profile_id: profile.id,
          include: {
            contact_email: :score
          }
        ).map(&:symbolize_keys).first[:contact_email]
      end

      it { should eq 'highest@example.com' }
    end

    describe 'by activation rate' do
      let!(:activation) do
        create(:activation, score: score, scope: 'user', steps: steps)
      end
      let!(:high_score_user) do
        fixtures
          .user('high', 2)
          .events_all_time(visited_site: 1, ran_report: 1)
          .group(group)
          .profiles(profile)
          .traits(email: 'highest@example.com')
      end
      let!(:low_score_user) do
        fixtures
          .user('low', 1)
          .events_all_time(visited_site: 1)
          .group(group)
          .profiles(profile)
          .traits(email: 'lowest@example.com')
      end
      let!(:score) { create(:score, product: product, id: profile.id) }
      let(:group) { fixtures.group('test') }
      let(:product) { create(:product) }
      let(:steps) do
        [
          { type: 'event', event: 'visited_site' },
          { type: 'event', event: 'ran_report' }
        ]
      end

      subject do
        factory.groups(
          activation_factory: ActivationFactory.new(product),
          include: {
            contact_email: :activation_rate
          },
          profile_id: profile.id,
        ).map(&:symbolize_keys).first[:contact_email]
      end

      it { should eq 'highest@example.com' }
    end

    describe 'by last seen' do
      let!(:last_user) do
        fixtures
          .user('high', 2)
          .events_all_time(visited_site: 1, ran_report: 1)
          .group(group)
          .profiles(profile)
          .traits(
            created_at: '2019-12-29T00:12:58Z',
            email: 'last@example.com'
          )
      end
      let!(:first_user) do
        fixtures
          .user('low', 1)
          .events_all_time(visited_site: 1)
          .group(group)
          .profiles(profile)
          .traits(
            created_at: '2018-12-29T00:12:58Z',
            email: 'first@example.com'
          )
      end
      let(:group) { fixtures.group('test') }

      subject do
        factory.groups(
          include: {
            contact_email: :first_seen
          },
          profile_id: profile.id,
        ).map(&:symbolize_keys).first[:contact_email]
      end

      it { should eq 'last@example.com' }
    end

    describe 'by first created' do
      let!(:last_user) do
        fixtures
          .user('last', 2)
          .events_all_time(visited_site: 1, ran_report: 1)
          .group(group)
          .profiles(profile)
          .traits(
            created_at: '2019-12-29T00:12:58Z',
            email: 'last@example.com'
          )
      end
      let!(:first_user) do
        fixtures
          .user('first', 1)
          .events_all_time(visited_site: 1)
          .group(group)
          .profiles(profile)
          .traits(
            created_at: '2018-12-29T00:12:58Z',
            email: 'first@example.com'
          )
      end
      let(:group) { fixtures.group('test') }

      subject do
        factory.groups(
          include: {
            contact_email: :first_created
          },
          profile_id: profile.id,
        ).map(&:symbolize_keys).first[:contact_email]
      end

      it { should eq 'first@example.com' }
    end

    describe 'by last seen' do
      let!(:last_user) do
        fixtures
          .user('last', 2)
          .calculations(profile, last_seen: -3)
          .group(group)
          .profiles(profile)
          .traits(email: 'last@example.com')
      end
      let!(:first_user) do
        fixtures
          .user('first', 1)
          .calculations(profile, last_seen: -5)
          .group(group)
          .profiles(profile)
          .traits(email: 'first@example.com')
      end
      let(:group) { fixtures.group('test') }

      subject do
        factory.groups(
          include: {
            contact_email: :last_seen
          },
          profile_id: profile.id,
        ).map(&:symbolize_keys).first[:contact_email]
      end

      it { should eq 'last@example.com' }
    end
  end

  describe 'when a user has triggered email_sent' do
    let!(:alert) do
      create :alert,
             custom_filter: custom_filter,
             filter_type: 'custom',
             name: 'Email',
             product: score.product,
             scope: 'user',
             score_id: score.id
    end
    let!(:first_user) do
      fixtures
        .user('first', 1)
        .events_all_time("sherlock_email_sent:#{alert.id}" => 1)
        .group(group)
        .profiles(profile)
    end
    let!(:other_user) do
      fixtures
        .user('other', 2)
        .events_all_time(event: 1)
        .group(other_group)
        .profiles(profile)
    end
    let!(:score) { create(:score, product: product, id: profile.id) }
    let!(:target) { create(:target, alert: alert,  name: :email) }
    let!(:user_first_group) do
      fixtures
        .user('same-group', 3)
        .group(group)
        .profiles(profile)
    end
    let(:custom_filter) do
      {
        operands: [
          { event: 'event name', frequency_value: 1, type: 'event' }
        ],
        type: 'and'
      }
    end
    let(:group) { fixtures.group('test') }
    let(:other_group) { fixtures.group('other_test') }
    let(:product) { create(:product) }

    subject do
      factory.groups(
        email_sent: alert.id,
        profile_id: profile.id
      ).map(&:symbolize_keys)
    end

    it { should eq [{ id: other_group.id }] }
  end
end
