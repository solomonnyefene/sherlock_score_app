require 'rails_helper'

RSpec.describe ReportingDB::AccountQueries do
  let(:profile) { fixtures.profile(1) }

  let(:display_trait) { 'name' }
  let(:trait_scope) { 'group' }
  let(:limit) { 10 }

  describe '#top_accounts' do
    let(:results) do
      db.top_accounts(profile.id, display_trait: display_trait, trait_scope: trait_scope, limit: limit)
    end

    subject { results.map(&:symbolize_keys) }

    context 'when there are no users' do
      it 'is empty' do
        expect(subject).to be_empty
      end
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
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('xyz', id = 2) }

        context 'when the groups have no users' do
          it 'is empty' do
            # note: top_accounts() only shows active accounts
            expect(subject).to be_empty
          end
        end

        context 'when the groups have assigned users' do
          before do
            group1.users(user1, user2, user3)
            group2.users(user4)
          end

          context 'when the groups have no name' do
            it 'is a list of accounts where the name is nil' do
              expect(subject).to eq [
                {
                  id: 1,
                  name: nil,
                  score: 0.5,              # (0.25 + 0.75) / 2 -- user3 was inactive so isn't included
                  score_yesterday: 0.375,  # (0.5 + 0.25) / 2 -- user3 was inactive so isn't included
                  score_last_period: 0.25, # (0.25 + 0.25) / 2 -- user1 was inactive so isn't included
                  score_change: 0.125,     # score - score_yesterday
                },
                {
                  id: 2,
                  name: nil,
                  score: 0.125,
                  score_yesterday: nil,
                  score_last_period: nil,
                  score_change: 0.125,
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
                expect(subject).to eq ['ACME', 'xyz']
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

  describe '#score_over_time_for_account' do
    subject { db.score_over_time_for_account(profile.id, group.id).map(&:symbolize_keys) }

    context 'when the group does not exist' do
      let(:group) { double(:group, id: 23) }

      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when the group exists' do
      let!(:group) { fixtures.group('1234') }

      context 'when the group has no users' do
        it 'is empty' do
          expect(subject).to be_empty
        end
      end

      context 'when the group has users' do
        let!(:user1) { fixtures.user('foo').group(group) }
        let!(:user2) { fixtures.user('bar').group(group) }
        let!(:user3) { fixtures.user('baz').group(group) }

        context 'when the users are inactive' do
          it 'is empty' do
            expect(subject).to be_empty
          end
        end

        context 'when the users are active' do
          before do
            user1.score_over_time(profile,
              {days_ago: 0, raw_score: 1200, score: 0.1}, # today's data is not included
              {days_ago: -1, raw_score: 1000, score: 0.125 },
              {days_ago: -2, raw_score: 2000, score: 0.25 },
              {days_ago: -3, raw_score: 0, score: 0 },
            )

            user2.score_over_time(profile,
              {days_ago: -1, raw_score: 3000, score: 0.375 },
              {days_ago: -2, raw_score: 0, score: 0 },
              {days_ago: -3, raw_score: 1000, score: 0.125 },
            )
          end

          it 'is the account score over time' do
            expect(subject).to eq [
              {
                days_ago: 0,      # FIXME: days ago are shifted by one currently
                avg_score: 0.25,  # (0.125 + 0.375) / 2 -- user3 is omitted
                total_score: 0.5
              },
              {
                days_ago: 1,
                avg_score: 0.25,  # 0.25 / 1 -- user2 and user3 are omitted
                total_score: 0.25
              },
              {
                days_ago: 2,
                avg_score: 0.125, # 0.125 / 1 -- user1 and user3 are omitted
                total_score: 0.125,
              }
            ]
          end

          context 'when a user is blacklisted' do
            before { user1.blacklist }

            it 'is omitted from the results' do
              expect(subject).to eq [
                {
                  days_ago: 0,
                  avg_score: 0.375,
                  total_score: 0.375
                },
                {
                  days_ago: 1,
                  avg_score: nil,
                  total_score: nil,
                },
                {
                  days_ago: 2,
                  avg_score: 0.125,
                  total_score: 0.125,
                }
              ]
            end
          end

          context 'when the group is blacklisted' do
            before { group.blacklist }

            it 'is included in results' do
              expect(subject).to eq [
                {
                  days_ago: 0,
                  avg_score: 0.25,
                  total_score: 0.5
                },
                {
                  days_ago: 1,
                  avg_score: 0.25,
                  total_score: 0.25
                },
                {
                  days_ago: 2,
                  avg_score: 0.125,
                  total_score: 0.125,
                }
              ]
            end
          end
        end
      end
    end
  end
end
