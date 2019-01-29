require 'rails_helper'

RSpec.describe ReportingDB::SlackbotQueries do
  let(:profile) { fixtures.profile(1) }

  let(:query) { '' }
  let(:display_trait) { 'name' }
  let(:trait_scope) { 'group' }
  let(:limit) { 10 }

  describe '#search_globally_for' do
    subject { db.search_globally_for(query, profile.id, limit: limit).map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) { fixtures.user('1234', id = 1).profiles(profile).traits(email: 'foo@bar.com') }
      let!(:user2) { fixtures.user('5678', id = 2).profiles(profile) }

      context 'when the users are inactive' do
        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              email: 'foo@bar.com',
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
              score: nil,
              score_yesterday: nil,
              score_last_period: nil,
              score_change: nil
            }
          ]
        end
      end

      context 'when the users are active' do
        before do
          user1.score(profile.id, raw_score: 1200, score: 0.5, score_yesterday: 0.25, score_last_period: 0.125, score_change: 0.25)
          user2.score(profile.id, raw_score: 1000, score: 0.25, score_yesterday: 0.375, score_last_period: 0, score_change: -0.125)
        end

        it 'is a list of users' do
          expect(subject).to eq [
            {
              id: 1,
              tracking_id: '1234',
              email: 'foo@bar.com',
              score: 0.5,
              score_yesterday: 0.25,
              score_last_period: 0.125,
              score_change: 0.25
            },
            {
              id: 2,
              tracking_id: '5678',
              email: nil,
              score: 0.25,
              score_yesterday: 0.375,
              score_last_period: 0,
              score_change: -0.125
            }
          ]
        end

        context 'when searching by tracking ID' do
          let(:query) { '7' }

          it 'is a list of users that match' do
            expect(subject).to eq [
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end
        end

        context 'when searching by email' do
          let(:query) { 'bar' }

          it 'is a list of users that match' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              }
            ]
          end
        end

        context 'when no users match the query' do
          let(:query) { 'nobody' }

          it_behaves_like :no_results
        end

        context 'when limiting results' do
          let(:limit) { 1 }

          it 'is the expected number of results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              }
            ]
          end
        end

        context 'when a user is blacklisted' do
          before { user1.blacklist }

          it 'is included in the results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end
        end

        context 'when a user is part of a blacklisted group' do
          let!(:group) { fixtures.group('23').users(user1).blacklist }

          it 'is included in the results' do
            expect(subject).to eq [
              {
                id: 1,
                tracking_id: '1234',
                email: 'foo@bar.com',
                score: 0.5,
                score_yesterday: 0.25,
                score_last_period: 0.125,
                score_change: 0.25
              },
              {
                id: 2,
                tracking_id: '5678',
                email: nil,
                score: 0.25,
                score_yesterday: 0.375,
                score_last_period: 0,
                score_change: -0.125
              }
            ]
          end
        end
      end
    end
  end

  describe '#search_globally_for_account' do
    let(:results) do
      db.search_globally_for_account(user_query: query, profile_id: profile.id, display_trait: display_trait, trait_scope: trait_scope, limit: limit)
    end

    subject { results.map(&:symbolize_keys) }

    context 'when there are no users' do
      it_behaves_like :no_results
    end

    context 'when there are users' do
      let!(:user1) do
        fixtures
          .user('foo@acme.com')
          .score(profile, raw_score: 1400, score: 0.25, score_yesterday: 0.5, score_last_period: 0.0, score_change: -0.25)
      end

      let!(:user2) do
        fixtures
          .user('bar@acme.com')
          .score(profile, raw_score: 1200, score: 0.75, score_yesterday: 0.25, score_last_period: 0.25, score_change: 0.5)
      end

      let!(:user3) do
        fixtures
          .user('qux@acme.com')
          .score(profile, raw_score: 0, score: 0.0, score_yesterday: 0.0, score_last_period: 0.25, score_change: 0.0)
      end

      let!(:user4) do
        fixtures
          .user('abc@xyz.com')
          .score(profile, raw_score: 1400, score: 0.125, score_yesterday: 0.0, score_last_period: 0.0, score_change: -0.125)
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

          context 'when the groups have no name' do
            # the query can't match by name if the name is missing
            it_behaves_like :no_results
          end

          context 'when the groups have a name' do
            before do
              group1.traits(name: 'ACME')
              group2.traits(name: 'xyz')

              user1.traits(account_name: 'acme inc.')
              user4.traits(account_name: 'XYZ corporation')
            end

            context 'when using a group-scoped trait' do
              it 'is a list of accounts' do
                expect(subject).to eq [
                  {
                    id: 1,
                    name: 'ACME',
                    score: 0.5,              # (0.25 + 0.75) / 2 -- user3 was inactive so isn't included
                    score_yesterday: 0.375,  # (0.5 + 0.25) / 2 -- user3 was inactive so isn't included
                    score_last_period: 0.25, # (0.25 + 0.25) / 2 -- user1 was inactive so isn't included
                    score_change: 0.125,     # score - score_yesterday
                  },
                  {
                    id: 2,
                    name: 'xyz',
                    score: 0.125,
                    score_yesterday: nil,
                    score_last_period: nil,
                    score_change: 0.125,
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
                    score_change: 0.125,
                  },
                  {
                    id: 2,
                    name: 'XYZ corporation',
                    score: 0.125,
                    score_yesterday: nil,
                    score_last_period: nil,
                    score_change: 0.125,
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
                      score_change: 0.125,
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
                      score_change: 0.125,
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
                      score_change: 0.125,
                    },
                    {
                      id: 2,
                      name: 'XYZ corporation',
                      score: 0.125,
                      score_yesterday: nil,
                      score_last_period: nil,
                      score_change: 0.125,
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
