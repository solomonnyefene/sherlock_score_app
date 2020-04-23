require 'rails_helper'

RSpec.describe '/app/activations/:id/preview' do
  let!(:activation) { create(:activation, score: score, scope: 'user') }
  let!(:score) { create(:score, product: user.products.first) }
  let!(:user) { create(:user, :registered) }
  let(:activation_step) { create :activation_step, activation: activation }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:url) { "/app/activations/#{activation.id}/preview" }

  before { sign_in(user) }

  describe 'POST' do
    let(:content) do
      {
        'blocks' => [
          {
            'key' => 'bok04',
            'text' => 'This is a step.',
            'type' => 'unstyled',
            'depth' => 0,
            'inlineStyleRanges' => [],
            'entityRanges' => [],
            'data' => {}
          }
        ],
        'entityMap' => {}
      }
    end
    let(:params) do
      {
        scope: 'account',
        activation_steps_attributes: [
          { active: true, description: content, id: activation_step.id }
        ]
      }
    end

    before { post url, params: params }

    it 'returns successfully' do
      expect(response.status).to eq(200)
    end

    it 'sets the active attribute' do
      expect(json[:activation][:steps]).to include(a_hash_including(active: true))
    end

    it 'returns the rendered HTML for each step' do
      expect(json[:activation][:steps]).to include(
        a_hash_including(description_html: '<div>This is a step.</div>')
      )
    end

    it 'returns the preview as HTML' do
      expect(json[:html]).to eq %(<div>This is a step.</div>)
    end
  end
end
