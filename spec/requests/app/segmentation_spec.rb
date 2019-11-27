require 'rails_helper'

RSpec.describe 'Segmentation' do
  let!(:score) { create(:score, product: product) }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }
  let!(:event) { fixtures.event('visited site', 1) }

  describe '/app/scores/{id}/segmentation' do
    let!(:user_trait) { fixtures.user_trait('created_at') }
    let!(:user_trait_b) { fixtures.user_trait('role') }
    let!(:group_trait) { fixtures.group_trait('created_at') }

    let!(:steps) { [ { type: 'event', event: 'visited site' } ] }
    let!(:profile) { fixtures.profile(score.id).weights('visited site' => 1) }

    let!(:user_activation) { create(:activation, score: score, scope: :user, steps: steps) }

    let!(:group) do
      fixtures
        .group('acme')
        .traits(account_name: 'Acme')
        .calculations(score.id, { score: 0.5 })
    end

    let!(:tracked_user) do
      fixtures
        .user('1')
        .group(group)
        .profiles(score.id)
        .calculations(score.id, { score: 0.5 })
        .events_all_time('visited site' => 1)
        .traits(created_at: '2018-02-01T02:00:00.000Z', name: 'John Doe', role: 'admin')
    end

    let!(:user_a) { fixtures.user('2').profiles(score.id).traits(role: 'user')}
    let!(:user_b) { fixtures.user('3').profiles(score.id).traits(role: 'user')}
    let!(:user_c) { fixtures.user('4').profiles(score.id).traits(role: 'user2')}
    let!(:user_d) { fixtures.user('5').profiles(score.id).traits(role: 'user3')}
    let!(:user_e) { fixtures.user('6').profiles(score.id).traits(role: 'user4')}
    let!(:user_f) { fixtures.user('7').profiles(score.id).traits(role: 'user5')}
    let!(:user_g) { fixtures.user('8').profiles(score.id).traits(role: 'user6')}
    let!(:user_h) { fixtures.user('9').profiles(score.id).traits(role: 'user7')}
    let!(:user_i) { fixtures.user('10').profiles(score.id).traits(role: 'user8')}
    let!(:user_j) { fixtures.user('11').profiles(score.id).traits(role: 'user9')}
    let!(:user_k) { fixtures.user('12').profiles(score.id).traits(role: 'user10')}
    let!(:user_l) { fixtures.user('13').profiles(score.id).traits(role: 'admin')}
    let!(:user_m) { fixtures.user('14').profiles(score.id).traits(role: 'admin')}

    before do
      fixtures
        .insert(:profile_users, {
          profile_id: score.id, user_id: tracked_user.id
        })
      fixtures.profile(score.id).weights({ 'visited site': 1 })
      tracked_user.events_by_day('visited site': [-1])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
      end

      describe 'simple' do
        before do
          get "/app/scores/#{score.id}/segmentation", params: {
            scope: 'user', trait_id: "#{user_trait.id}", segment_id: '0', active: 'false', limit: '9'
          }
        end

        describe 'the returned JSON'  do
          subject { json }
  
          it { should include :total, :values }
        end
  
        describe 'values should be an array' do
          subject { json[:values] }
  
  
          it { should be_an(Array) }
        end

        describe 'values should have two items' do
          subject { json[:values].length }
  
  
          it { should eq 2 }
        end
  
        describe 'first result' do
          subject { json[:values].first }
  
          it do
            should include(
              :value => '2018-02-01T02:00:00.000Z',
              :occurrence => 1,
              :others => false
            )
          end
        end
      end

      describe 'multiple results' do
        before do
          get "/app/scores/#{score.id}/segmentation", params: {
            scope: 'user', trait_id: "#{user_trait_b.id}", segment_id: '0', active: 'false', limit: '9'
          }
        end

        describe 'have most common value first' do
          subject { json[:values].first }
          
          it { should include(:value => 'admin', :occurrence => 3) }
        end

        describe 'have second most common value second' do
          subject { json[:values].second }
  
          it { should include(:value => 'user', :occurrence => 2) }
        end

        describe 'have other less common values last' do
          subject { json[:values].last }

          it { should include(:value => 'All others', :occurrence => 2) }
        end
      end

      describe 'tenure' do
        before do
          get "/app/scores/#{score.id}/segmentation", params: {
            scope: 'user', trait_id: "tenure", segment_id: '0', active: 'false', limit: '9'
          }
        end

        subject { json[:values].first }

        it { should include(:value => 'Over one year') }
      end

      describe 'score' do
        before do
          get "/app/scores/#{score.id}/segmentation", params: {
            scope: 'user', trait_id: "score", segment_id: '0', active: 'false', limit: '9'
          }
        end

        describe do
          subject { json[:values].second }

          it { should include(:value => '26 to 50', :occurrence => 1) }
        end
      end

      describe 'activation' do
        before do
          get "/app/scores/#{score.id}/segmentation", params: {
            scope: 'user', trait_id: "activation", segment_id: '0', active: 'false', limit: '9'
          }
        end

        describe do
          subject { json[:values].second }

          it { $stderr.puts json }
          it { should include(:value => '1 step', :occurrence => 1) }
        end
      end
    end
  end
end
