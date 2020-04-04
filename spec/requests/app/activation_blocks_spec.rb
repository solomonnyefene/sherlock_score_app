require 'rails_helper'

RSpec.describe '/app/activations/:id/activation_blocks' do
  let!(:activation_block) { create :activation_block, activation: activation }
  let(:activation) { create :activation, scope: 'account', score: score }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:score) { create(:score, product: user.products.first) }
  let(:url) { "/app/activations/#{activation.id}/activation_blocks" }
  let(:user) { create(:user, :registered) }

  before do
    Gatekeeper.enable(:emails, user)
    sign_in(user)
  end

  describe 'GET' do
    before { get url }

    it 'renders successfully' do
      expect(response.status).to eq 200
    end

    describe 'the response body' do
      subject { json }

      it { should match(a_hash_including(id: activation.id)) }
    end

    describe 'the steps attribute' do
      subject { json[:steps] }

      it { should include(a_hash_including(content: nil)) }
      it { should include(a_hash_including(filter: activation.steps[0].symbolize_keys )) }
    end
  end

  describe 'PUT' do
    let(:content) do
      {
        'blocks' => [
          {
            'key' => 'bok04',
            'text' => 'Updated',
            'type' => 'unstyled',
            'depth' => 0,
            'inlineStyleRanges' => [],
            'entityRanges' => [],
            'data' => {}
          },
        ],
        'entityMap' => {}
      }
    end

    before { put url, params: { steps: [content] } }

    it 'renders successfully' do
      expect(response.status).to eq 200
    end

    it 'updates the content' do
      expect(json[:steps][0][:content][:blocks][0][:text]).to eq 'Updated'
    end
  end
end
