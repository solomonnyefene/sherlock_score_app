require 'rails_helper'

RSpec.describe FilterTree::PropertyFilter do
  it_behaves_like :particle_filters

  describe 'validations' do
    let(:type) { 'property' }
    let!(:trait) { fixtures.user_trait('foo') }
    let(:property_index) { trait.id }

    subject { described_class.new(type: type, property: property_index, db: db, timezone: 'UTC') }

    context 'when type is property' do
      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when type is not property' do
      let(:type) { 'wutang' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when property is absent' do
      let(:property_index) { nil }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Property can't be blank"
      end
    end
  end

  describe 'matching' do
    subject do
      expect(filter).to be_valid
      prefix = scope == 'user' ? 'user' : 'group'
      db.query(filter.to_sql).to_a.map { |row| row["#{prefix}_id"] }.uniq.sort
    end

    let(:filter) do
      described_class.new(type: 'property', property: trait.id, db: db, timezone: 'UTC', scope: scope, **options)
    end

    let(:options) { {} }

    context 'when matching users' do
      let(:scope) { 'user' }

      let!(:trait) { fixtures.user_trait('foo') }

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }

        context 'when no users have the trait' do
          it_behaves_like :no_results

          context 'when negating the match' do
            let(:options) { {negate: true} }

            it 'is all users' do
              expect(subject).to eq [1, 2, 3]
            end
          end
        end

        context 'when users have the trait' do
          before do
            user1.traits(foo: 'bar')
            user2.traits(foo: 'BAZ')
          end

          context 'when a comparison mode is omitted' do
            it 'is a list of users with the trait' do
              expect(subject).to eq [1, 2]
            end

            context 'when negating the match' do
              let(:options) { {negate: true} }

              it 'is all other users' do
                expect(subject).to eq [3]
              end
            end
          end
        end
      end
    end

    context 'when matching groups' do
      let(:scope) { 'account' }

      let!(:trait) { fixtures.group_trait('foo') }

      context 'when there are no groups' do
        it_behaves_like :no_results
      end

      context 'when there are groups' do
        let!(:group1) { fixtures.group('123', id = 1) }
        let!(:group2) { fixtures.group('456', id = 2) }
        let!(:group3) { fixtures.group('789', id = 3) }

        context 'when no groups have the trait' do
          it_behaves_like :no_results

          context 'when negating the match' do
            let(:options) { {negate: true} }

            it 'is all groups' do
              expect(subject).to eq [1, 2, 3]
            end
          end
        end

        context 'when groups have the trait' do
          before do
            group1.traits(foo: 'bar')
            group2.traits(foo: 'BAZ')
          end

          context 'when a comparison mode is omitted' do
            it 'is a list of groups with the trait' do
              expect(subject).to eq [1, 2]
            end

            context 'when negating the match' do
              let(:options) { {negate: true} }

              it 'is all other groups' do
                expect(subject).to eq [3]
              end
            end
          end
        end
      end
    end
  end
end
