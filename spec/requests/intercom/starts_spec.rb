# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'intercom/start' do
  let!(:score) { create(:score, name: 'Trial', product: product) }
  let!(:segment) { create :segment, product: product, score: score }
  let!(:tracked_user) do
    fixtures
      .user('test@example.com', 1)
      .profiles(score.id)
      .segment(score.id, segment.id)
      .traits(created_at: 1.month.ago.iso8601)
  end
  let!(:user) { create :user, :registered }
  let(:default_request_body) do
    {
      workspace_id: '123',
      admin: { email: user.email },
      customer: { user_id: 'test@example.com' }
    }
  end
  let(:json) { Oj.load(response.body, symbol_keys: true) }
  let(:product) { user.products.first }
  let(:request_body) { default_request_body }
  let(:url) { '/intercom/start' }

  before do
    tracked_user.events_by_day("visited site" => [-1, -7])
    post url, params: request_body, as: :json
  end

  it 'returns a 200 status' do
    expect(response.status).to eq 200
  end

  it 'returns a `canvas` key' do
    expect(json.keys).to include :canvas
  end

  describe 'the first component' do
    subject { json[:canvas][:content][:components][0] }

    it 'is a dropdown' do
      expect(subject[:type]).to eq('dropdown')
    end

    describe 'when the user matches 2 profiles' do
      let(:score_2) { create :score, name: 'Paid', product: product }

      before do
        fixtures.insert(:profile_users, { profile_id: score.id, user_id: tracked_user.id })
        fixtures.insert(:profile_users, { profile_id: score_2.id, user_id: tracked_user.id })
        post url, params: request_body, as: :json
      end

      it 'adds both scores to the dropdown' do
        expect(subject[:options].map { |option| option[:text] })
          .to eq %w[Trial Paid]
      end
    end
  end

  describe 'the `View in Sherlock` link' do
    subject { json[:canvas][:content][:components].last }

    it 'uses the correct user ID' do
      expect(subject[:action][:url])
        .to eq "https://app.sherlockscore.com/scores/#{score.id}/users/#{tracked_user.id}"
    end
  end

  describe 'frequency' do
    subject { json[:canvas][:content][:components][2][:items][2] }

    it { should match(a_hash_including(value: "1/7 days")) }
  end

  describe 'tenure' do
    subject { json[:canvas][:content][:components][2][:items][4] }

    it { should match(a_hash_including(field: "Tenure", value: 'about 1 month')) }
  end

  describe 'segments' do
    subject { json[:canvas][:content][:components][2][:items][5] }

    it { should match(a_hash_including(field: "Segments", value: 'My Custom Segment')) }
  end
end
