require 'rails_helper'

RSpec.describe ActivationHtml do
  describe '#call' do
    let(:activation) do
      create(
        :activation,
        intro: intro,
        score: score,
        scope: 'user',
        activation_steps_attributes: [step1]
      )
    end
    let(:intro) do
      {
        'blocks' => [
          {
            'key' => 'a',
            'text' => 'Intro',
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
    let(:score) { create(:score, product: user.products.first) }
    let(:step_description) do
      {
        'blocks' => [
          {
            'key' => 'b',
            'text' => 'Step 1',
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
    let(:score) { create(:score, product: user.products.first) }
    let(:step1) do
      {
        active_at: Time.zone.now,
        description: step_description,
        filter: { event: 'step1', type: 'event' }
      }
    end
    let(:user) { create(:user, :registered) }

    subject { described_class.new(activation).call }

    it 'returns the HTML as a String' do
      is_expected.to eq %(<div>Intro</div>\n<div>Step 1</div>)
    end
  end
end
