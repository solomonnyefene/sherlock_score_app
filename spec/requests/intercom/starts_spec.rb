# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'intercom/start' do
  let!(:group) { fixtures.group('acme').segment(score.id, segment.id) }
  let!(:profile) { fixtures.profile(score.id).weights('visited site' => 1) }
  let!(:score) { create(:score, name: 'Trial', product: product) }
  let!(:segment) { create :segment, product: product, score: score }
  let!(:segment_2) do
    create :segment, name: 'Another Segment',
                     product: product,
                     score: score
  end
  let!(:slack) do
    create :connection, active: true, product: product, score: score
  end
  let!(:tracked_user) do
    fixtures
      .user('test@example.com', 1)
      .group('acme')
      .profiles(profile)
      .segment(score.id, segment.id)
      .segment(score.id, segment_2.id)
      .traits(created_at: 30.days.ago.iso8601)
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

    it 'displays the scoring profile as text' do
      expect(subject[:type]).to eq 'text'
    end

    it 'renders the profile name' do
      expect(subject[:text]).to eq score.name
    end

    describe 'when the user matches 2 profiles' do
      let!(:another_connection) do
        create :connection,
               active: true,
               product: product,
               score: score_2
      end
      let(:score_2) { create :score, name: 'Paid', product: product }

      before do
        tracked_user.profiles(score_2.id)
        post url, params: request_body, as: :json
      end

      it 'is a dropdown' do
        expect(subject[:type]).to eq('dropdown')
      end

      it 'adds both scores to the dropdown' do
        expect(subject[:options].map { |option| option[:text] })
          .to eq %w[Trial Paid]
      end
    end
  end

  describe 'the `View in Sherlock` link' do
    subject { json[:canvas][:content][:components][-2] }

    it 'uses the correct user ID' do
      expect(subject[:action][:url])
        .to eq "https://app.sherlockscore.com/scores/#{score.id}/users/#{tracked_user.id}"
    end
  end

  describe 'adoption' do
    subject { json[:canvas][:content][:components][1][:items][2] }

    it { should match(a_hash_including(field: 'Adoption', value: '100%')) }
  end

  describe 'frequency' do
    subject { json[:canvas][:content][:components][1][:items][3] }

    it { should match(a_hash_including(value: "1/7 days")) }
  end

  describe 'tenure' do
    subject { json[:canvas][:content][:components][1][:items][5] }

    it { should match(a_hash_including(field: 'Tenure', value: 'about 1 month')) }

    describe 'when it is nil' do
      let!(:tracked_user) do
        fixtures
          .user('test@example.com', 1)
          .group('acme')
          .profiles(profile)
          .segment(score.id, segment.id)
          .segment(score.id, segment_2.id)
      end

      before { post url, params: request_body, as: :json }

      it { should match(a_hash_including(field: 'Tenure', value: 'Unknown')) }
    end
  end

  describe 'segments' do
    subject { json[:canvas][:content][:components][1][:items][6] }

    it { should match(a_hash_including(field: 'Segments', value: 'My Custom Segment, Another Segment')) }
  end

  describe 'the `Show account details` link' do
    subject { json[:canvas][:content][:components].last }

    it 'is present' do
      expect(subject[:label]).to eq 'Show account details'
    end
  end

  describe 'when requesting the extended view of the widget' do
    let(:request_body) { default_request_body.merge(component_id: 'view-more') }

    subject { json[:canvas][:content][:components][6] }

    it { should match(a_hash_including(type: 'data-table')) }

    it 'displays total users' do
      expect(subject[:items][1])
        .to match(a_hash_including(field: 'Total Users', value: '1'))
    end

    it 'displays active users' do
      expect(subject[:items][2])
        .to match(a_hash_including(field: 'Active Users', value: '0'))
    end

    it 'displays the account score' do
      expect(subject[:items][3])
        .to match(a_hash_including(field: 'Score', value: '0'))
    end

    it 'displays the score change' do
      expect(subject[:items][4])
        .to match(a_hash_including(field: 'Score Change', value: '0.0'))
    end

    it 'displays the adoption' do
      expect(subject[:items][5])
        .to match(a_hash_including(field: 'Adoption', value: '100%'))
    end

    it 'displays the frequency' do
      expect(subject[:items][6])
        .to match(a_hash_including(field: 'Frequency', value: '1/7 days'))
    end

    it 'displays the activation' do
      expect(subject[:items][7])
        .to match(a_hash_including(field: 'Activation', value: '0%'))
    end

    it 'displays the tenure' do
      expect(subject[:items][8])
        .to match(a_hash_including(field: 'Tenure', value: 'about 1 month'))
    end

    it 'displays the account segments' do
      expect(subject[:items][9])
        .to match(
          a_hash_including(field: 'Segments', value: 'My Custom Segment')
        )
    end
  end

  describe 'when the user does not exist' do
    let(:request_body) { { admin: { email: 'nouser@example.com' } } }

    before do
      post url, params: request_body, as: :json
    end

    it 'returns a 200 status' do
      expect(response.status).to eq 200
    end

    it 'displays a Not Found message' do
      expect(json[:canvas][:content][:components][0][:text])
        .to eq "Can't find this user in Sherlock."
    end

    it 'displays a link to the docs' do
      expect(json[:canvas][:content][:components][1][:id])
        .to eq "help"
    end
  end

  describe 'when the tracked user does not exist in the profile' do
    let(:request_body) do
      default_request_body.merge(
        customer: { user_id: 'no-user@example.com' }
      )
    end

    before do
      post url, params: request_body, as: :json
    end

    it 'returns a 200 status' do
      expect(response.status).to eq 200
    end

    it 'displays a Not Found message' do
      expect(json[:canvas][:content][:components][0][:text])
        .to eq "Can't find this user in Sherlock."
    end
  end

  describe 'when there are no matching scores' do
    let(:product) { create :product }

    before do
      post url, params: request_body, as: :json
    end

    it 'returns a 200 status' do
      expect(response.status).to eq 200
    end

    it 'displays a Not Found message' do
      expect(json[:canvas][:content][:components][0][:text])
        .to eq "Can't find this user in Sherlock."
    end
  end

  describe 'when the user is nil in the request' do
    let(:request_body) do
      default_request_body.merge(
        customer: { user_id: nil }
      )
    end

    before do
      post url, params: request_body, as: :json
    end

    it 'returns a 200 status' do
      expect(response.status).to eq 200
    end

    it 'displays a Not Found message' do
      expect(json[:canvas][:content][:components][0][:text])
        .to eq "Can't find this user in Sherlock."
    end
  end

  describe 'when the product no longer exists' do
    let(:product) { create :product }

    before do
      user.accounts = []
      user.save
      post url, params: request_body, as: :json
    end

    it 'returns a 200 status' do
      expect(response.status).to eq 200
    end

    it 'displays a Not Found message' do
      expect(json[:canvas][:content][:components][0][:text])
        .to eq "Can't find this user in Sherlock."
    end
  end
end
