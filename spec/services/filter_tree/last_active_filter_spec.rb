require 'rails_helper'

RSpec.describe FilterTree::LastActiveFilter do
  let(:type) { 'last_active' }

  it_behaves_like :filters

  describe 'validations' do
    context 'when type is not "last_active"' do
      subject { described_class.new(type: 'foo', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when score ID is absent' do
      subject { described_class.new(type: 'last_active', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Score can't be blank"
      end
    end

    context 'when score ID is not a number' do
      subject do
        described_class.new(
          type: 'last_active',
          score_id: [],
          db: db,
          timezone: 'UTC'
        )
      end

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Score is not a number'
      end
    end

    context 'when score ID is not an integer' do
      subject do
        described_class.new(
          type: 'last_active',
          score_id: 3.14,
          db: db,
          timezone: 'UTC'
        )
      end

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Score must be an integer'
      end
    end
  end

  describe '#to_h' do
    subject do
      described_class.new(
        type: 'last_active',
        score_id: 1,
        date_range: {
          type: 'preset',
          preset: 'ever'
        },
        db: db,
        timezone: 'UTC'
      )
    end

    it 'returns a hash with all the relevant properties' do
      expect(subject.to_h.deep_symbolize_keys).to eq(
        type: 'last_active',
        negate: false,
        scoreId: 1,
        dateRange: {
          type: 'preset',
          preset: 'ever'
        }
      )
    end
  end

  describe 'matching' do
    let(:profile) { fixtures.profile(1).weights(visited_site: 1, ran_report: 10) }

    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      db.query(filter.to_sql).pluck("#{prefix}_id").uniq.sort
    end

    let(:filter) do
      described_class.new(type: 'last_active', db: db, timezone: 'UTC', score_id: profile.id, scope: scope, **options)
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

        context 'when the users are inactive' do
          it_behaves_like :no_results
        end

        context 'when the users did events outside of the last 90 days' do
          before do
            user1.events_all_time(visited_site: 10)
            user2.events_all_time(ran_report: 999)
            user3.events_all_time(signed_up: 1)
          end

          it_behaves_like :no_results

          context 'when the users did events in the past 90 days' do
            before do
              user1.events_by_day(visited_site: -1)
              user2.events_by_day(signed_up: 0)
              user3.events_by_day(ran_report: 0)
            end

            context 'when the users are not part of the profile' do
              it_behaves_like :no_results
            end

            context 'when the users are part of the profile' do
              before { profile.users(user1, user2, user3) }

              it 'is a list of users that did scored events in the past 90 days' do
                expect(subject).to eq [1, 3]
              end

              context 'when using a date range' do
                let(:options) do
                  {
                    date_range: {
                      type: 'preset',
                      preset: preset
                    }
                  }
                end

                context 'when the preset is "today"' do
                  let(:preset) { 'today' }

                  it 'is a list of users that did a scored event today' do
                    expect(subject).to eq [3]
                  end
                end

                context 'when the preset is "yesterday"' do
                  let(:preset) { 'yesterday' }

                  it 'is a list of users that did a scored event yesterday' do
                    expect(subject).to eq [1]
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
