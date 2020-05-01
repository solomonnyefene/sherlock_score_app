require 'rails_helper'

RSpec.describe 'Email Previews' do
  let!(:traits) do
    fixtures.group_trait('name')
  end
  let!(:score) { create(:score, product: user.products.first) }
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:user) { create(:user, :registered) }

  describe 'POST /app/email_preview' do
    let(:content) { nil }
    let(:email_params) do
      {
        alert: {
          custom_filter: {
            operands: [
              { event: 'event name', frequency_value: 1, type: 'event' }
            ],
            type: 'and'
          },
          name: 'Email',
          scope: 'user',
          score_id: score.id
        },
        target: {
          detail: {
            'content' => content, 'sender_id' => user.id, 'subject' => 'Subject'
          }
        }
      }
    end

    before do
      Gatekeeper.enable(:emails, user)
      sign_in(user)
      post '/app/email_preview', params: { email: email_params }
    end

    it 'returns the subject line' do
      expect(json[:email][:subject]).to eq 'Subject'
    end

    it 'returns the `from` address' do
      expect(json[:email][:from]).to eq user.email
    end

    it 'returns the `to` address from example data' do
      expect(json[:email][:to]).to eq 'abc@example.com'
    end
  end
end
