require 'rails_helper'

RSpec.describe Query::UserTraits do
  # these tests have been ported from the legacy reporting layer
  # they're a bit of a mess, but they provide good coverage
  describe 'legacy accessors' do
    let(:profile) { fixtures.profile(1) }

    describe '#user_trait_values' do
      let(:trait_name) { 'foo' }
      let(:search) { '' }

      subject do
        factory.user_traits(
          distinct: true,
          name: trait_name,
          matches: search,
          include: {
            value: true
          },
          limit: 10
        ).pluck('value')
      end

      context 'when there are no users' do
        it_behaves_like :no_results
      end

      context 'when there are users' do
        let!(:user1) { fixtures.user('123', id = 1) }
        let!(:user2) { fixtures.user('456', id = 2) }
        let!(:user3) { fixtures.user('789', id = 3) }

        context 'when the users have no traits' do
          it_behaves_like :no_results
        end

        context 'when the users have traits' do
          before do
            user1.traits(foo: 'BAR',    abc: 'xyz')
            user2.traits(foo: 'foobar', abc: 'xyz')
            user3.traits(foo: 'qux',    abc: 'XYZ')
          end

          context 'when the search term matches all values' do
            it 'is a list of all values' do
              expect(subject.sort).to eq %w[BAR foobar qux]
            end
          end

          context 'when the search term matches some values' do
            let(:search) { 'bar' }

            it 'is a list of matching values' do
              expect(subject.sort).to eq %w[BAR foobar]
            end

            context 'when the search term is mixed case' do
              let(:search) { 'bAr' }

              it 'is a list of matching values' do
                expect(subject.sort).to eq %w[BAR foobar]
              end
            end
          end

          context 'when the search term matches no values' do
            let(:search) { 'the quick brown fox' }

            it 'is empty' do
              expect(subject).to be_empty
            end
          end

          context 'when the trait has duplicate values' do
            let(:trait_name) { 'abc' }

            it 'eliminates case-exact duplicates' do
              expect(subject.sort).to eq %w[XYZ xyz]
            end
          end
        end
      end
    end

    describe '#traits_for_user' do
      subject do
        factory.user_traits(
          distinct: true,
          user_id: user.id,
          include: {
            name: true,
            value: true
          }
        ).map(&:symbolize_keys).sort_by { |row| row.first }
      end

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
end
