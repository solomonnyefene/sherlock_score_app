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
      let!(:tracked_user) do
        fixtures
          .user('1')
          .group(group)
          .profiles(profile)
      end
      let(:group) { fixtures.group('test') }
      let(:profile) { fixtures.profile(score.id) }

      before do
        sign_in(user)
        get url
      end

      it 'returns a 200' do
        expect(response.status).to eq 200
      end

      it 'returns a count of matching accounts' do
        expect(json[:account_count]).to eq 1
      end
    end
  end
end
