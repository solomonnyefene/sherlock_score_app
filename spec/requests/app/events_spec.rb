require 'rails_helper'

RSpec.describe 'scores/events' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let!(:score) do
    fixtures.event('visited site')
    create(:score, product: product)
  end
  let(:user) { create(:user, :registered) }

  describe '/app/scores/{id}/events' do
    describe 'when signed in' do
      before do
        sign_in(user)
        get "/app/scores/#{score.id}/events"
      end

      describe 'the returned JSON' do
        subject { json.keys }

        it { should include(:by) }
        it { should include(:limit) }
        it { should include(:offset) }
        it { should include(:order) }
        it { should include(:results) }
      end

      describe 'the results' do
        subject { json[:results].first.keys }

        it { should include :adoption_rate_for_lookback }
      end

      describe 'sorted by total users' do
        let!(:event) { fixtures.event('visited site', 1) }
        let(:url) { "#{base_url}?by=total_users" }

        describe 'the results' do
          subject { json[:results] }

          xit { should include('test') }
        end
      end
    end

    describe 'when not signed in' do
      before { get "/app/scores/#{score.id}/events" }

      it 'returns a 401 error' do
        expect(response.status).to eq 401
      end
    end
  end
end
