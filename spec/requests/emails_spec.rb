require 'rails_helper'

RSpec.describe '/app/emails' do
  let!(:target) { create :target, alert: alert, name: :email }
  let(:alert) do
    create :alert,
           custom_filter: custom_filter,
           filter_type: 'custom',
           name: 'Email',
           product: score.product,
           scope: 'user',
           score_id: score.id
  end
  let(:custom_filter) do
    {
      operands: [{ event: 'event name', frequency_value: 1, type: 'event' }],
      type: 'and'
    }
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:score) { create(:score, product: user.products.first) }
  let(:user) { create(:user, :registered) }

  before do
    Gatekeeper.enable(:emails, user)
    sign_in(user)
  end

  describe 'GET /app/emails' do
    let(:url) { '/app/emails' }

    before { get url }

    it 'renders successfully' do
      expect(response.status).to eq 200
    end

    describe 'the response body' do
      subject { json }

      it { should include(a_hash_including(name: 'Email')) }
      it { should include(a_hash_including(id: alert.id)) }
    end
  end

  describe 'GET /app/emails/:id' do
    let!(:tracked_user) do
      fixtures.user('1', 1).events_all_time(
        "sherlock_email_sent:#{alert.id}" => 1
      ).traits(email: 'user1@example.com', name: 'Example')
    end
    let(:url) { "/app/emails/#{alert.id}" }

    before { get url }

    it 'renders successfully' do
      expect(response.status).to eq 200
    end

    describe 'body[:alert]' do
      subject { json[:alert] }

      it { should match(a_hash_including(name: 'Email')) }
      it { should match(a_hash_including(id: alert.id)) }
    end

    describe 'body[:target]' do
      subject { json[:target] }

      it { should match(a_hash_including(name: 'email')) }
    end

    describe 'body[:insights]' do
      subject { json[:insights] }

      it { should match(a_hash_including(sent: 1)) }
      it do
        should match(
                 a_hash_including(
                   recipients: [
                     {
                       id: tracked_user.id,
                       email: 'user1@example.com',
                       display_name: 'Example'
                     }
                   ]
                 )
               )
      end
    end
  end

  describe 'PATCH /app/emails/:id' do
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
          }
        ],
        'entityMap' => {}
      }
    end
    let(:url) { "/app/emails/#{alert.id}" }

    before do
      patch url, params: { email: { target: { detail: { content: content } } } }
    end

    it 'renders successfully' do
      expect(response.status).to eq 200
    end

    it 'updates the email body' do
      expect(
        json[:target][:detail][:content][:blocks][0][:text]
      ).to eq 'Updated'
    end
  end

  describe 'DELETE /app/emails/:id' do
    let(:url) { "/app/emails/#{alert.id}" }

    before { delete url }

    it 'returns a success response' do
      expect(response.status).to eq 204
    end

    it 'deletes the email' do
      expect(Alert.count).to eq 0
    end
  end
end
