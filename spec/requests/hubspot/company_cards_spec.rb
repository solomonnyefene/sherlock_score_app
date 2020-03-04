# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Hubspot::CompanyCards' do
  let(:json) { Oj.load(response.body, symbol_keys: true) }

  describe 'GET /hubspot/company_card' do
    let(:url) { '/hubspot/company_card' }

    describe 'without params' do
      before { get url }

      it 'returns an empty response' do
        expect(response.body).to be_empty
      end
    end

    describe "when the user isn't connected to a product" do
      let(:user) { create :user }

      before do
        get url, params: {
          userEmail: user.email
        }
      end

      it 'returns an empty response' do
        expect(response.body).to be_empty
      end
    end

    describe 'when the account doesn\'t match any profile' do
      let!(:tracked_user) do
        fixtures
          .user('test@example.com', 1)
          .group(group)
      end
      let(:group) { fixtures.group('acme') }
      let(:product) { registered_user.products.first }
      let(:registered_user) { create :user, :registered }
      let(:score) { create(:score, name: 'Trial', product: product) }

      before do
        get url, params: {
          domain: 'example.com',
          userEmail: registered_user.email
        }
      end

      subject { json[:results] }

      it { should be_empty }
    end

    describe 'with a registered user and a valid email address' do
      let!(:slack_connection) do
        create :connection, active: true, product: product, score: score
      end
      let!(:tracked_user) do
        fixtures
          .user('test@example.com', 1)
          .group(group)
          .profiles(profile)
          .segment(score.id, segment.id)
          .segment(score.id, segment_2.id)
          .traits(created_at: 30.days.ago.iso8601)
          .events_by_day("visited site" => [0])
      end
      let(:group) { fixtures.group('acme').segment(score.id, segment.id).calculations(profile.id, score: 1) }
      let(:product) { registered_user.products.first }
      let(:profile) { fixtures.profile(score.id).weights('visited site' => 1) }
      let(:registered_user) { create :user, :registered }
      let(:score) { create(:score, name: 'Trial', product: product) }
      let(:segment) { create :segment, product: product, score: score }
      let(:segment_2) do
        create :segment, name: 'Another Segment',
                         product: product,
                         score: score
      end

      before do
        get url, params: {
          domain: 'example.com',
          userEmail: registered_user.email
        }
      end

      subject { json[:results].first }

      it 'includes the scoring profile name' do
        expect(subject[:title]).to eq score.name
      end

      it 'includes the activation rate' do
        expect(subject[:activation_rate]).to eq 0
      end

      it 'includes the adoption rate' do
        expect(subject[:adoption_rate_recent]).to eq 100
      end

      it 'includes frequency' do
        expect(subject[:frequency]).to eq '1/7'
      end

      it 'includes the score ID' do
        expect(subject[:objectId]).to eq score.id
      end

      it 'includes the engagement score' do
        expect(subject[:score]).to eq 100
      end

      it 'includes segments' do
        expect(subject[:segments]).to eq 'My Custom Segment'
      end

      it 'includes tenure' do
        expect(subject[:tenure]).to eq 'about 1 month'
      end

      it 'includes active users' do
        expect(subject[:active_users]).to eq 0
      end

      it 'includes total_users' do
        expect(subject[:total_users]).to eq 1
      end
    end
  end
end
