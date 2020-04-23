require 'rails_helper'

RSpec.describe '/app/email_signatures' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:url) { '/app/email_signatures' }

  describe 'when un-authenticated' do
    subject { response.status }

    before { get url }

    it { should eq 401 }
  end

  describe 'when authenticated' do
    let!(:user) { create(:user, :registered) }
    let(:content) do
      {
        blocks: [
          {
            'key' => 'bok04',
            'text' => 'This is a bold.',
            'type' => 'unstyled',
            'depth' => 0,
            'inlineStyleRanges' => [
              { 'offset' => 10, 'length' => 4, 'style' => 'BOLD' }
            ],
            'entityRanges' => [],
            'data' => {}
          },
        ],
        entityMap: {}
      }
    end

    before { sign_in user }

    describe 'GET app/email_signatures' do
      subject { json }

      describe 'with no users' do
        before { get url }

        it 'has a success status code' do
          expect(response.status).to eq 200
        end

        it { should eq({ signatures: [] }) }
      end

      describe 'with 2 users and 1 existing signature' do
        let!(:user_connection) do
          create(:connection_authorization,
                 integration: 'google-oauth2',
                 product: user.products.first,
                 user: user)
        end
        let!(:user_signature) do
          create(:email_signature, content: content, user: user)
        end
        let!(:user_2) do
          create(:user).tap do |u|
            create(:accounts_user, account: user.accounts.first, user: u)
            create(:connection_authorization,
                   integration: 'google-oauth2',
                   product: user.products.first,
                   user: u)
          end
        end

        before { get url }

        it 'includes an item for each connected user' do
          is_expected.to eq(signatures: [
            {
              content_html: "<div>This is a <span style=\"font-weight: bold;\">bold</span>.</div>",
              content_raw: content.deep_symbolize_keys,
              id: user_signature.id,
              user: {
                email: user.email,
                id: user.id
              }
            },
            {
              content_html: nil,
              content_raw: nil,
              id: nil,
              user: {
                email: user_2.email,
                id: user_2.id
              }
            }
          ])
        end
      end
    end

    describe 'POST /app/users/:user_id/email_signatures' do
      let(:email_signature_params) do
        { content: new_content }
      end
      let(:new_content) do
        {
          blocks: [
            {
              'key' => 'bok04',
              'text' => 'This is new.',
              'type' => 'unstyled',
              'depth' => 0,
              'inlineStyleRanges' => [],
              'entityRanges' => [],
              'data' => {}
            },
          ],
          entityMap: {}
        }
      end
      let(:url) { "/app/users/#{user.id}/email_signatures" }

      before do
        post url, params: email_signature_params
      end

      it 'creates an email signature' do
        expect(User.last.email_signature).to be_present
      end

      it 'sets the email signature' do
        expect(json[:content_html]).to eq '<div>This is new.</div>'
      end
    end

    describe 'PUT /app/email_signatures/:id' do
      let!(:signature) { create(:email_signature, content: content, user: user) }
      let(:email_signature_params) do
        { content: new_content }
      end
      let(:new_content) do
        {
          blocks: [
            {
              'key' => 'bok04',
              'text' => 'This is different.',
              'type' => 'unstyled',
              'depth' => 0,
              'inlineStyleRanges' => [],
              'entityRanges' => [],
              'data' => {}
            },
          ],
          entityMap: {}
        }
      end
      let(:url) { "/app/email_signatures/#{signature.id}" }

      before do
        put url, params: email_signature_params
      end

      it 'renders success' do
        expect(response.status).to eq 200
      end

      it 'updates the email signature' do
        expect(json[:content_html]).to eq '<div>This is different.</div>'
      end
    end

    describe 'DELETE /app/email_signatures/:id' do
      let!(:signature) { create(:email_signature, content: content, user: user) }
      let(:url) { "/app/email_signatures/#{signature.id}" }

      before { delete url }

      it 'renders success' do
        expect(response.status).to eq 204
      end

      it 'deletes the email signature' do
        expect(EmailSignature.count).to eq 0
      end
    end
  end
end
