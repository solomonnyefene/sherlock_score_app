require 'rails_helper'

RSpec.describe FilterTree::LogicalOperator do
  it_behaves_like :filters

  before(:each) { fixtures.event('foo', id = 37) }

  context 'validations' do
    let(:type) { 'and' }
    let(:operands) { [{ type: 'event', event: 37 }] }

    subject do
      described_class.new(type: type, operands: operands, db: db, timezone: 'UTC')
    end

    context 'when type is "and"' do
      let(:type) { 'and' }

      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when type is invalid' do
      let(:type) { 'wutang' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type must be one of "and", "or", "xor"'
      end
    end

    context 'when operands is empty' do
      let(:operands) { [] }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Operands can't be blank"
      end
    end

    context 'when children are invalid' do
      let(:operands) { [{ type: 'event' }] }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to match_array(["Event can't be blank"])
      end
    end

    context "when children's children are invalid" do
      let(:operands) do
        [
          {
            type: 'and',
            operands: [{ type: 'event' }]
          }
        ]
      end

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include("Event can't be blank")
      end
    end
  end

  context '#operands' do
    let(:operands) { [{ type: 'event', event: 37 }] }

    subject do
      described_class.new(type: 'and', operands: operands, db: db, timezone: 'UTC')
    end

    it 'returns an array of the appropriate filter objects' do
      expect(subject.operands.first).to be_an FilterTree::EventFilter
    end
  end

  describe '#to_h' do
    let(:params) do
      {
        type: 'and',
        operands: operands
      }
    end
    let(:operands) { [{ type: 'event', event: 37 }] }
    let(:operator) { described_class.new(db: db, timezone: 'UTC', **params) }

    subject { operator.to_h }

    it 'includes the operands' do
      expect(subject[:operands]).to include({
        type: 'event',
        event: 'foo',
        negate: false
      })
    end

    context 'when operator has a dateRange' do
      let(:params) do
        {
          type: 'then',
          operands: operands,
          date_range: {
            type: 'preset',
            preset: 'last_7_days'
          }
        }
      end

      it 'includes the date range' do
        expect(subject).to include({
          dateRange: {
            type: 'preset',
            preset: 'last_7_days'
          }
        })
      end
    end
  end

  describe 'matching' do
    let(:profile) { fixtures.profile(1) }

    subject do
      raise filter.errors.full_messages.join(', ') unless filter.valid?
      prefix = scope == 'user' ? 'user' : 'group'
      db.query(filter.to_sql).to_a.map { |row| row["#{prefix}_id"] }.uniq.sort
    end

    let(:filter) do
      described_class.new(type: type, scope: scope, operands: operands, db: db, profile_id: profile.id, timezone: 'UTC')
    end

    let(:has_foo_trait) { {type: 'property', property: 'foo'} }
    let(:has_bar_trait) { {type: 'property', property: 'bar'} }
    let(:operands) { [has_foo_trait, has_bar_trait] }

    context 'when matching users' do
      let(:scope) { 'user' }

      let!(:user1) { fixtures.user('123', id = 1).traits(foo: 'abc') }
      let!(:user2) { fixtures.user('456', id = 2).traits(bar: 'def') }
      let!(:user3) { fixtures.user('789', id = 3).traits(foo: 'xyz', bar: 'ghi') }

      context 'when using a conjunction' do
        let(:type) { 'and' }

        context 'when the users are not part of the profile' do
          it_behaves_like :no_results
        end

        context 'when the users are part of the profile' do
          before { profile.users(user1, user2, user3) }

          it 'is a list of matching users' do
            expect(subject).to eq [3]
          end

          context 'when there is one operand' do
            let(:operands) { [has_foo_trait] }

            it 'is a list of matching users' do
              expect(subject).to eq [1, 3]
            end

            context 'when a user is blacklisted' do
              before { user3.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [1]
              end
            end

            context 'when a user is part of a blacklisted group' do
              before { fixtures.group('acme').users(user3).blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [1]
              end
            end
          end
        end
      end

      context 'when using a disjunction' do
        let(:type) { 'or' }

        context 'when the users are not part of the profile' do
          it_behaves_like :no_results
        end

        context 'when the users are part of the profile' do
          before { profile.users(user1, user2, user3) }

          it 'is a list of matching users' do
            expect(subject).to eq [1, 2, 3]
          end

          context 'when there is one operand' do
            let(:operands) { [has_foo_trait] }

            it 'is a list of matching users' do
              expect(subject).to eq [1, 3]
            end

            context 'when a user is blacklisted' do
              before { user3.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [1]
              end
            end

            context 'when a user is part of a blacklisted group' do
              before { fixtures.group('acme').users(user3).blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [1]
              end
            end
          end
        end
      end

      context 'when using an exclusive disjunction' do
        let(:type) { 'xor' }

        context 'when the users are not part of the profile' do
          it_behaves_like :no_results
        end

        context 'when the users are part of the profile' do
          before { profile.users(user1, user2, user3) }

          it 'is a list of matching users' do
            expect(subject).to eq [1, 2]
          end

          context 'when there is one operand' do
            let(:operands) { [has_foo_trait] }

            it 'is a list of matching users' do
              expect(subject).to eq [1, 3]
            end

            context 'when a user is blacklisted' do
              before { user3.blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [1]
              end
            end

            context 'when a user is part of a blacklisted group' do
              before { fixtures.group('acme').users(user3).blacklist }

              it 'is omitted from results' do
                expect(subject).to eq [1]
              end
            end
          end
        end
      end
    end

    context 'when matching groups' do
      let(:scope) { 'account' }

      let!(:group1) { fixtures.group('acme', id = 1).traits(foo: 'abc') }
      let!(:group2) { fixtures.group('xyz', id = 2).traits(bar: 'def') }
      let!(:group3) { fixtures.group('abc', id = 3).traits(foo: 'xyz', bar: 'ghi') }

      context 'when using a conjunction' do
        let(:type) { 'and' }

        context 'when there are no users' do
          it_behaves_like :no_results
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('789') }
          let!(:user4) { fixtures.user('000') }
          let!(:user5) { fixtures.user('012') }

          context 'when the users are not part of the groups' do
            it_behaves_like :no_results
          end

          context 'when the users are part of the groups' do
            before do
              group1.users(user1, user2)
              group2.users(user3, user4)
              group3.users(user5)
            end

            context 'when the users are not part of the profile' do
              it_behaves_like :no_results
            end

            context 'when the users are part of the profile' do
              before { profile.users(user1, user2, user3, user4, user5) }

              it 'is a list of matching groups' do
                expect(subject).to eq [3]
              end

              context 'when there is one operand' do
                let(:operands) { [has_foo_trait] }

                it 'is a list of matching groups' do
                  expect(subject).to eq [1, 3]
                end

                context 'when a group is blacklisted' do
                  before { group3.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [1]
                  end
                end

                context 'when a group is made up of only blacklisted users' do
                  before { user5.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [1]
                  end
                end
              end
            end
          end
        end
      end

      context 'when using a disjunction' do
        let(:type) { 'or' }

        context 'when there are no users' do
          it_behaves_like :no_results
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('789') }
          let!(:user4) { fixtures.user('000') }
          let!(:user5) { fixtures.user('012') }

          context 'when the users are not part of the groups' do
            it_behaves_like :no_results
          end

          context 'when the users are part of the groups' do
            before do
              group1.users(user1, user2)
              group2.users(user3, user4)
              group3.users(user5)
            end

            context 'when the users are not part of the profile' do
              it_behaves_like :no_results
            end

            context 'when the users are part of the profile' do
              before { profile.users(user1, user2, user3, user4, user5) }

              it 'is a list of matching groups' do
                expect(subject).to eq [1, 2, 3]
              end

              context 'when there is one operand' do
                let(:operands) { [has_foo_trait] }

                it 'is a list of matching groups' do
                  expect(subject).to eq [1, 3]
                end

                context 'when a group is blacklisted' do
                  before { group3.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [1]
                  end
                end

                context 'when a group is made up of only blacklisted users' do
                  before { user5.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [1]
                  end
                end
              end
            end
          end
        end
      end

      context 'when using an exclusive disjunction' do
        let(:type) { 'xor' }

        context 'when there are no users' do
          it_behaves_like :no_results
        end

        context 'when there are users' do
          let!(:user1) { fixtures.user('123') }
          let!(:user2) { fixtures.user('456') }
          let!(:user3) { fixtures.user('789') }
          let!(:user4) { fixtures.user('000') }
          let!(:user5) { fixtures.user('012') }

          context 'when the users are not part of the groups' do
            it_behaves_like :no_results
          end

          context 'when the users are part of the groups' do
            before do
              group1.users(user1, user2)
              group2.users(user3, user4)
              group3.users(user5)
            end

            context 'when the users are not part of the profile' do
              it_behaves_like :no_results
            end

            context 'when the users are part of the profile' do
              before { profile.users(user1, user2, user3, user4, user5) }

              it 'is a list of matching groups' do
                expect(subject).to eq [1, 2]
              end

              context 'when there is one operand' do
                let(:operands) { [has_foo_trait] }

                it 'is a list of matching groups' do
                  expect(subject).to eq [1, 3]
                end

                context 'when a group is blacklisted' do
                  before { group3.blacklist }

                  it 'is omitted from results' do
                    expect(subject).to eq [1]
                  end
                end

                context 'when a group is made up of only blacklisted users' do
                  before { user5.blacklist }

                  it 'is omitted from results' do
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
