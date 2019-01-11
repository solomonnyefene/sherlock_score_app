require 'rails_helper'

RSpec.describe FilterTree::EventFilter do
  let(:type) { 'event' }

  it_behaves_like :particle_filters

  describe 'validations' do
    context 'when type is not "event"' do
      subject { described_class.new(type: 'property', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when event is omitted' do
      subject { described_class.new(type: 'event', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Event can't be blank"
      end
    end

    context 'when frequency occurrence is not an accepted occurrence' do
      subject { described_class.new(frequencyOccurrence: 'wutang', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency occurrence must be one of "at_least", "at_most", "exactly"'
        )
      end
    end

    context 'when frequency value is negative' do
      subject { described_class.new(frequencyValue: -1, db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency value must be greater than or equal to 0'
        )
      end
    end

    context 'when frequency value is not a number' do
      subject { described_class.new(frequencyValue: 'wutang', db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency value is not a number'
        )
      end
    end

    context 'when frequency value is not an integer' do
      subject { described_class.new(frequencyValue: 1.2, db: db, timezone: 'UTC') }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'has a helpful error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include(
          'Frequency value must be an integer'
        )
      end
    end
  end

  before(:each) { fixtures.event('foo', id = 21) }

  describe '#to_h' do
    let(:attrs) do
      {
        type: 'event',
        event: 21,
        negate: false,
        frequencyOccurrence: 'at_least',
        frequencyValue: 1
      }
    end

    subject { FilterTree::EventFilter.new(db: db, timezone: 'UTC', **attrs).to_h }

    it 'returns a hash of attributes' do
      expect(subject.symbolize_keys).to eq(
        type: 'event',
        negate: false,
        event: 'foo',
        frequencyOccurrence: 'at_least',
        frequencyValue: 1
      )
    end

    context 'when given an event id' do
      let(:attrs) { { event: 21 } }

      it 'translates the event id to a name' do
        expect(subject[:event]).to eq 'foo'
      end
    end

    context 'when given an event name' do
      let(:attrs) { { event: 'foo' } }

      it 'preserves the name' do
        expect(subject[:event]).to eq 'foo'
      end
    end
  end

  describe 'matching' do
    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      db.query(filter.to_sql).to_a.map { |row| row["#{prefix}_id"] }.uniq.sort
    end

    let(:negate) { false }

    let!(:event) { fixtures.event('page_view') }

    let(:filter) do
      described_class.new(type: 'event', negate: negate, event: event.id, db: db, scope: scope, date_range: date_range, timezone: 'UTC', **options)
    end

    let(:date_range) { nil }

    let(:options) { {} }

    context 'when matching users' do
      let(:scope) { 'user' }

      context 'when there are no users' do
        it_behaves_like :no_results

        context 'when negating the match' do
          let(:negate) { true }

          it_behaves_like :no_results
        end
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }

        context 'when the users have not done the event' do
          it_behaves_like :no_results

          context 'when negating the match' do
            let(:negate) { true }

            it 'is a list of all users' do
              expect(subject).to eq [1, 2, 3]
            end
          end
        end

        context 'when the users have done the event' do
          before do
            user1
              .events_by_day(page_view: [0, -1, -1, -1, -7, -8], signed_up: [0, -1])
              .events_all_time(page_view: 6, signed_up: 2)

            user2
              .events_by_day(signed_up: [0, -1, -30])
              .events_all_time(signed_up: 3)

            user3
              .events_by_day(page_view: [0, 0])
              .events_all_time(page_view: 2)
          end

          it 'is a list of users that did the event ever' do
            expect(subject).to eq [1, 3]
          end

          context 'when negating the match' do
            let(:negate) { true }

            it 'is a list of all other users' do
              expect(subject).to eq [2]
            end
          end

          context 'when matching by event count' do
            let(:options) { {frequencyOccurrence: match_type, frequencyValue: value} }

            context 'when using the "at_most" match mode' do
              let(:match_type) { 'at_most' }

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of users that never did the event' do
                  expect(subject).to eq [2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is a list of all other users' do
                    expect(subject).to eq [1, 3]
                  end
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of users that did the event <= 2 times' do
                  expect(subject).to eq [2, 3]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is all other users' do
                    expect(subject).to eq [1]
                  end
                end
              end
            end

            context 'when using the "at_least" match mode' do
              let(:match_type) { 'at_least' }

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is everyone' do
                  # note: everyone did the event >= 0 times
                  expect(subject).to eq [1, 2, 3]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it_behaves_like :no_results
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of users that did the event >= 2 times' do
                  expect(subject).to eq [1, 3]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is a list of all other users' do
                    expect(subject).to eq [2]
                  end
                end
              end
            end

            context 'when using the "exactly" match mode' do
              let(:match_type) { 'exactly' }

              context 'when the value is zero' do
                let(:value) { 0 }

                it 'is a list of users that never did the event' do
                  expect(subject).to eq [2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is a list of all other users' do
                    expect(subject).to eq [1, 3]
                  end
                end
              end

              context 'when the value is two' do
                let(:value) { 2 }

                it 'is a list of users that did the event 2 times' do
                  expect(subject).to eq [3]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is a list of all other users' do
                    expect(subject).to eq [1, 2]
                  end
                end
              end
            end
          end

          context 'when only considering event occurrences from today' do
            let(:date_range) { {type: 'preset', preset: 'today'} }

            it 'is a list of users that did the event today' do
              expect(subject).to eq [1, 3]
            end

            context 'when negating the match' do
              let(:negate) { true }

              it 'is a list of all other users' do
                expect(subject).to eq [2]
              end
            end

            context 'when matching by event count' do
              let(:options) { {frequencyOccurrence: match_type, frequencyValue: value} }

              context 'when using the "at_most" match mode' do
                let(:match_type) { 'at_most' }

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of users that never did the event' do
                    expect(subject).to eq [2]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [1, 3]
                    end
                  end
                end

                context 'when the value is one' do
                  let(:value) { 1 }

                  it 'is a list of users that did the event <= 1 time' do
                    expect(subject).to eq [1, 2]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [3]
                    end
                  end
                end

                context 'when the value is two' do
                  let(:value) { 2 }

                  it 'is a list of users that did the event <= 2 times' do
                    expect(subject).to eq [1, 2, 3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it_behaves_like :no_results
                  end
                end
              end

              context 'when using the "at_least" match mode' do
                let(:match_type) { 'at_least' }

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is everyone' do
                    # note: everyone did the event >= 0 times
                    expect(subject).to eq [1, 2, 3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it_behaves_like :no_results
                  end
                end

                context 'when the value is one' do
                  let(:value) { 1 }

                  it 'is a list of users that did the event >= 1 time' do
                    expect(subject).to eq [1, 3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [2]
                    end
                  end
                end

                context 'when the value is two' do
                  let(:value) { 2 }

                  it 'is a list of users that did the event >= 2 times' do
                    expect(subject).to eq [3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [1, 2]
                    end
                  end
                end
              end

              context 'when using the "exactly" match mode' do
                let(:match_type) { 'exactly' }

                context 'when the value is zero' do
                  let(:value) { 0 }

                  it 'is a list of users that never did the event' do
                    expect(subject).to eq [2]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [1, 3]
                    end
                  end
                end

                context 'when the value is one' do
                  let(:value) { 1 }

                  it 'is a list of users that did the event 1 time' do
                    expect(subject).to eq [1]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [2, 3]
                    end
                  end
                end

                context 'when the value is two' do
                  let(:value) { 2 }

                  it 'is a list of users that did the event 2 times' do
                    expect(subject).to eq [3]
                  end

                  context 'when negating the match' do
                    let(:negate) { true }

                    it 'is a list of all other users' do
                      expect(subject).to eq [1, 2]
                    end
                  end
                end
              end
            end
          end

          context 'when only considering event occurrences from yesterday' do
            let(:date_range) { {type: 'preset', preset: 'yesterday'} }

            it 'is a list of users that did the event yesterday' do
              expect(subject).to eq [1]
            end

            context 'when negating the match' do
              let(:negate) { true }

              it 'is a list of all other users' do
                expect(subject).to eq [2, 3]
              end
            end
          end
        end
      end
    end

    context 'when matching groups' do
      let(:scope) { 'account' }

      context 'when there are no groups' do
        it_behaves_like :no_results

        context 'when negating the match' do
          let(:negate) { true }

          it_behaves_like :no_results
        end
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('acme', id = 1) }
        let!(:group2) { fixtures.group('abc', id = 2) }
        let!(:group3) { fixtures.group('xyz', id = 3) }

        context 'when there are no users' do
          it_behaves_like :no_results

          context 'when negating the match' do
            let(:negate) { true }

            it 'is a list of all groups' do
              expect(subject).to eq [1, 2, 3]
            end
          end
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('789') }

          context 'when the users do not belong to groups' do
            it_behaves_like :no_results

            context 'when negating the match' do
              let(:negate) { true }

              it 'is a list of all groups' do
                expect(subject).to eq [1, 2, 3]
              end
            end
          end

          context 'when users belong to groups' do
            before do
              group1.users(user1, user2)
              group2.users(user3)
            end

            context 'when the users have not done the event' do
              it_behaves_like :no_results

              context 'when negating the match' do
                let(:negate) { true }

                it 'is a list of all groups' do
                  expect(subject).to eq [1, 2, 3]
                end
              end
            end

            context 'when the users have done the event' do
              before do
                # group1:
                user1
                  .events_by_day(page_view: [0], signed_up: [0, -1])
                  .events_all_time(page_view: 1, signed_up: 2)
                user2
                  .events_by_day(page_view: [0, -1, -1, -1, -7], signed_up: [0, -1, -30])
                  .events_all_time(page_view: 5, signed_up: 3)

                # group2:
                user3
                  .events_by_day(page_view: [0])
                  .events_all_time(page_view: 1)

                # group3: no users
              end

              it 'is a list of all groups that have done the event' do
                expect(subject).to eq [1, 2]
              end

              context 'when negating the match' do
                let(:negate) { true }

                it 'is a list of all other groups' do
                  expect(subject).to eq [3]
                end
              end

              context 'when matching by event count' do
                let(:options) { {frequencyOccurrence: match_type, frequencyValue: value} }

                context 'when using the "at_most" match mode' do
                  let(:match_type) { 'at_most' }

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups that never did the event' do
                      expect(subject).to eq [3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is a list of all other groups' do
                        expect(subject).to eq [1, 2]
                      end
                    end
                  end

                  context 'when the value is one' do
                    let(:value) { 1 }

                    it 'is a list of groups that did the event <= 1 time' do
                      expect(subject).to eq [2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is all other groups' do
                        expect(subject).to eq [1]
                      end
                    end
                  end
                end

                context 'when using the "at_least" match mode' do
                  let(:match_type) { 'at_least' }

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is everyone' do
                      # note: everyone did the event >= 0 times
                      expect(subject).to eq [1, 2, 3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it_behaves_like :no_results
                    end
                  end

                  context 'when the value is one' do
                    let(:value) { 1 }

                    it 'is a list of groups that did the event >= 1 time' do
                      expect(subject).to eq [1, 2]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is a list of all other groups' do
                        expect(subject).to eq [3]
                      end
                    end
                  end
                end

                context 'when using the "exactly" match mode' do
                  let(:match_type) { 'exactly' }

                  context 'when the value is zero' do
                    let(:value) { 0 }

                    it 'is a list of groups that never did the event' do
                      expect(subject).to eq [3]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is a list of all other groups' do
                        expect(subject).to eq [1, 2]
                      end
                    end
                  end

                  context 'when the value is one' do
                    let(:value) { 1 }

                    it 'is a list of groups that did the event 1 time' do
                      expect(subject).to eq [2]
                    end

                    context 'when negating the match' do
                      let(:negate) { true }

                      it 'is a list of all other groups' do
                        expect(subject).to eq [1, 3]
                      end
                    end
                  end
                end
              end

              context 'when only considering event occurrences from today' do
                let(:date_range) { {type: 'preset', preset: 'today'} }

                it 'is a list of groups that did the event today' do
                  expect(subject).to eq [1, 2]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is a list of all other groups' do
                    expect(subject).to eq [3]
                  end
                end

                context 'when matching by event count' do
                  let(:options) { {frequencyOccurrence: match_type, frequencyValue: value} }

                  context 'when using the "at_most" match mode' do
                    let(:match_type) { 'at_most' }

                    context 'when the value is zero' do
                      let(:value) { 0 }

                      it 'is a list of groups that never did the event' do
                        expect(subject).to eq [3]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [1, 2]
                        end
                      end
                    end

                    context 'when the value is one' do
                      let(:value) { 1 }

                      it 'is a list of groups that did the event <= 1 time' do
                        expect(subject).to eq [2, 3]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [1]
                        end
                      end
                    end

                    context 'when the value is two' do
                      let(:value) { 2 }

                      it 'is a list of groups that did the event <= 2 times' do
                        expect(subject).to eq [1, 2, 3]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it_behaves_like :no_results
                      end
                    end
                  end

                  context 'when using the "at_least" match mode' do
                    let(:match_type) { 'at_least' }

                    context 'when the value is zero' do
                      let(:value) { 0 }

                      it 'is everyone' do
                        # note: everyone did the event >= 0 times
                        expect(subject).to eq [1, 2, 3]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it_behaves_like :no_results
                      end
                    end

                    context 'when the value is one' do
                      let(:value) { 1 }

                      it 'is a list of groups that did the event >= 1 time' do
                        expect(subject).to eq [1, 2]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [3]
                        end
                      end
                    end

                    context 'when the value is two' do
                      let(:value) { 2 }

                      it 'is a list of groups that did the event >= 2 times' do
                        expect(subject).to eq [1]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [2, 3]
                        end
                      end
                    end
                  end

                  context 'when using the "exactly" match mode' do
                    let(:match_type) { 'exactly' }

                    context 'when the value is zero' do
                      let(:value) { 0 }

                      it 'is a list of groups that never did the event' do
                        expect(subject).to eq [3]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [1, 2]
                        end
                      end
                    end

                    context 'when the value is one' do
                      let(:value) { 1 }

                      it 'is a list of groups that did the event 1 time' do
                        expect(subject).to eq [2]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [1, 3]
                        end
                      end

                      context 'when a user is blacklisted' do
                        before { user2.blacklist }

                        # now only user1 (group 1) and user3 (group 2) are counted

                        it 'is a list of groups that did the event 1 time' do
                          expect(subject).to eq [1, 2]
                        end
                      end
                    end

                    context 'when the value is two' do
                      let(:value) { 2 }

                      it 'is a list of groups that did the event 2 times' do
                        expect(subject).to eq [1]
                      end

                      context 'when negating the match' do
                        let(:negate) { true }

                        it 'is a list of all other groups' do
                          expect(subject).to eq [2, 3]
                        end
                      end
                    end
                  end
                end
              end

              context 'when only considering event occurrences from yesterday' do
                let(:date_range) { {type: 'preset', preset: 'yesterday'} }

                it 'is a list of groups that did the event yesterday' do
                  expect(subject).to eq [1]
                end

                context 'when negating the match' do
                  let(:negate) { true }

                  it 'is a list of all other groups' do
                    expect(subject).to eq [2, 3]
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
