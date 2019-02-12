require 'rails_helper'

RSpec.describe FilterTree::SignedUpAtFilter do
  let(:type) { 'signed_up_at' }

  it_behaves_like :filters

  describe 'validations' do
    context 'when type is not "signed_up_at"' do
      subject { described_class.new(type: 'foo', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        type: 'signed_up_at',
        date_range: {
          type: 'preset',
          preset: 'ever'
        },
        db: db,
        timezone: 'UTC'
      )
    end

    it 'returns a hash with the correct properties' do
      expect(subject.to_h.deep_symbolize_keys).to eq(
        type: 'signed_up_at',
        negate: false,
        dateRange: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end
  end

  describe 'matching' do
    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      db.query(filter.sql, *filter.args).pluck("#{prefix}_id").uniq.sort
    end

    let(:filter) do
      described_class.new(type: 'signed_up_at', db: db, timezone: 'UTC', scope: scope, **options)
    end

    let(:options) { {} }

    context 'when matching users' do
      let(:scope) { 'user' }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }

        context 'when the users are missing the trait' do
          it_behaves_like :no_results
        end

        context 'when the users have the trait' do
          before do
            user1.traits(created_at: '2018-01-01T12:34:56Z')
            user2.traits(created_at: 'invalid')
            user3.traits(created_at: Time.now.utc.iso8601)
          end

          it 'is a list of users that signed up' do
            expect(subject).to eq [1, 3]
          end

          context 'when using a date range' do

            context 'when the date range is "today"' do
              let(:options) do
                {
                  date_range: {
                    type: 'preset',
                    preset: 'today'
                  }
                }
              end

              it 'is a list of users that signed up today' do
                expect(subject).to eq [3]
              end
            end

            context 'when the preset is "score_lookback"' do
              let(:score) { create(:score, lookback: lookback) }

              let(:options) do
                {
                  date_range: {
                    type: 'preset',
                    preset: 'score_lookback'
                  },
                  score_id: score.id
                }
              end

              before do
                user1.traits(created_at: (Time.now.utc - 1.day).iso8601)
                user2.traits(created_at: 'invalid')
                user3.traits(created_at: (Time.now.utc - 7.days).iso8601)
              end

              before { fixtures.event('visited site') }

              context 'when the lookback is one day' do
                let(:lookback) { 1 }

                it 'is a list of users that signed up yesterday' do
                  expect(subject).to eq [1]
                end
              end

              context 'when the lookback is one week' do
                let(:lookback) { 7 }

                it 'is a list of users that signed up in the past week' do
                  expect(subject).to eq [1, 3]
                end
              end
            end


            context 'when the date range is a specific day' do
              let(:options) do
                {
                  date_range: {
                    type: 'on',
                    date: '2018-01-01'
                  }
                }
              end

              it 'is a list of users that signed up on that day' do
                expect(subject).to eq [1]
              end
            end
          end
        end
      end
    end

    context 'when matching groups' do
      let(:scope) { 'account' }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users and groups' do
        let!(:user1) { fixtures.user('123') }
        let!(:user2) { fixtures.user('456') }
        let!(:user3) { fixtures.user('789') }
        let!(:user4) { fixtures.user('000') }

        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('abc', id = 2) }
        let!(:group3) { fixtures.group('xyz', id = 3) }
        let!(:group4) { fixtures.group('foo', id = 4) }

        context 'when the users are not part of a group' do
          it_behaves_like :no_results
        end

        context 'when the users are part of a group' do
          before do
            group1.users(user1, user2)
            group2.users(user3)
            group3.users(user4)
          end

          context 'when the users are missing the trait' do
            it_behaves_like :no_results
          end

          context 'when the users have the trait' do
            before do
              # group1:
              user1.traits(created_at: '2018-01-01T23:59:59Z')
              user2.traits(created_at: Time.now.utc.iso8601)

              # group2:
              user3.traits(created_at: 'invalid')

              # group3:
              user4.traits(created_at: Time.now.utc.iso8601)

              # group4 has no users
            end

            it 'is a list of groups that signed up ever' do
              expect(subject).to eq [1, 3]
            end

            context 'when using a date range' do
              context 'when the preset is "today"' do
                let(:options) do
                  {
                    date_range: {
                      type: 'preset',
                      preset: 'today'
                    }
                  }
                end

                it 'is a list of groups that signed up today' do
                  expect(subject).to eq [3]
                end

                context 'when a user is blacklisted' do
                  before { user1.blacklist }

                  it 'is omitted' do
                    expect(subject).to eq [1, 3]
                  end
                end
              end

              context 'when the date range is a specific day' do
                let(:options) do
                  {
                    date_range: {
                      type: 'on',
                      date: '2018-01-01'
                    }
                  }
                end

                it 'is a list of users that signed up on that day' do
                  expect(subject).to eq [1]
                end

                context 'when a group trait is present' do
                  before { group3.traits(created_at: '2018-01-01T00:00:00Z') }

                  it 'takes precedence' do
                    expect(subject).to eq [1, 3]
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
