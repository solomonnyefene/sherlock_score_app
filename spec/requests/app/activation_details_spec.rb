require 'rails_helper'

RSpec.describe 'activation details' do
  let!(:score) do
    create(:score, product: product)
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:user) { create(:user, :registered) }

  describe 'GET /app/scores/:score_id/activation_detail' do
    let(:url) { "/app/scores/#{score.id}/activation_detail" }

    describe 'when not authenticated' do
      before { get url }

      subject { response.status }

      it { should eq(401) }
    end

    describe 'when authenticated' do
      let!(:activation) { create(:activation, score: score, scope: :account) }
      let!(:tracked_user) do
        fixtures
          .user('1')
          .group(group)
          .profiles(profile)
          .events_all_time('visited site' => 1)
      end
      let(:group) do
        fixtures
          .group('test')
          .traits(name: 'Test')
          .calculations(score.id, score: 1)
      end
      let(:profile) { fixtures.profile(score.id) }

      before do
        sign_in(user)
        get url
      end

      it 'returns a 200' do
        expect(response.status).to eq 200
      end

      it 'returns a count of matching accounts' do
        expect(json[:total]).to eq 1
      end

      it 'returns the average activation rate' do
        expect(json[:average_activation_rate]).to eq '1.0'
      end

      it 'returns the results as an array' do
        expect(json[:results]).to match(kind_of(Array))
      end

      describe '->results' do
        subject { json[:results].first }

        it { should include(activation_rate: '1.0') }
        it { should include(name: 'Test') }
        it { should include(score: 1.0) }
      end
    end
  end
end
