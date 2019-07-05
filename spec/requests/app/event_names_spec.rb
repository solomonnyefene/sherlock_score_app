require 'rails_helper'

RSpec.describe 'scores/event_names' do
  let!(:profile) do
    fixtures.profile(score.id).weights(visited_site: 1)
  end
  let!(:score) do
    create(:score, product: product)
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }

  describe '/app/scores/{id}/events' do
    let!(:tracked_user) do
      fixtures
        .user('1')
        .profiles(profile)
        .events_by_day(signed_up: [-2])
    end

    describe 'when signed in' do
      before do
        sign_in(user)
        get "/app/scores/#{score.id}/event_names"
      end

      describe 'the returned JSON' do
        subject { json.first.keys }

        it { should include :key }
        it { should include :name }
      end

      describe '->name' do
        subject { json }

        it { should include(a_hash_including(name: 'Signed Up')) }
      end
    end
  end
end
