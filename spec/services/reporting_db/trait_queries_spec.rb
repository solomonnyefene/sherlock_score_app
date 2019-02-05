require 'rails_helper'

RSpec.describe ReportingDB::TraitQueries do
  let(:profile) { fixtures.profile(1) }

  describe '#traits_for_group' do
    subject { db.traits_for_group(group.id).map(&:symbolize_keys) }

    context 'when the group does not exist' do
      let(:group) { double(:group, id: 1) }

      it_behaves_like :no_results
    end

    context 'when there are groups' do
      let!(:group) { fixtures.group('1234', id = 1) }
      let!(:other_group) { fixtures.group('5678', id = 2) }

      context 'when the groups have no traits' do
        it_behaves_like :no_results
      end

      context 'when the groups have traits' do
        before do
          group.traits(name: 'foo', active: 'true')
          other_group.traits(name: 'bar', active: 'false')
        end

        it 'is a list of trait values by group' do
          expect(subject).to eq [
            {name: 'active', lastValue: 'true'},
            {name: 'name', lastValue: 'foo'}
          ]
        end
      end
    end
  end

  describe '#trait_for_all_groups' do
    subject { db.trait_for_all_groups('name').map(&:symbolize_keys) }

    context 'when there are no groups' do
      it_behaves_like :no_results
    end

    context 'when there are groups' do
      let!(:group1) { fixtures.group('1234', id = 1) }
      let!(:group2) { fixtures.group('5678', id = 2) }

      context 'when the groups have no traits' do
        it_behaves_like :no_results
      end

      context 'when the groups have traits' do
        before do
          group1.traits(name: 'foo', active: 'true')
          group2.traits(name: 'bar', active: 'false')
        end

        it 'is a list of trait values by group' do
          expect(subject).to eq [
            {group_id: 1, value: 'foo'},
            {group_id: 2, value: 'bar'}
          ]
        end
      end
    end
  end

  describe '#traits_for_user' do
    subject { db.traits_for_user(user.id).map(&:symbolize_keys).sort_by { |row| row.first } }

    context 'when the user does not exist' do
      let(:user) { double(:user, id: 1) }

      it_behaves_like :no_results
    end

    context 'when the user exists' do
      let(:user) { fixtures.user('12345') }

      context 'when the user has no traits' do
        it_behaves_like :no_results
      end

      context 'when the user has traits' do
        before { user.traits(email: 'foo@bar.com', foo: 'bar') }

        it 'is an array of traits' do
          expect(subject).to eq [
            {name: 'email', value: 'foo@bar.com'},
            {name: 'foo', value: 'bar'}
          ]
        end
      end
    end
  end
end
