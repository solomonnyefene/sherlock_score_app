# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'Hubspot::Cards' do
  describe 'GET /hubspot/card' do
    let(:url) { '/hubspot/card' }

    describe 'without params' do
      before { get url }

      it 'returns an empty response' do
        expect(response.body).to be_empty
      end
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
          .traits(created_at: 1.month.ago.iso8601)
          .events_by_day("visited site" => [0])
      end
      let(:group) { fixtures.group('acme').segment(score.id, segment.id) }
      let(:json) { Oj.load(response.body, symbol_keys: true) }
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
          email: 'test@example.com',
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
        expect(subject[:score]).to eq 0
      end

      it 'includes segments' do
        expect(subject[:segments]).to eq 'My Custom Segment, Another Segment'
      end

      it 'includes tenure' do
        expect(subject[:tenure]).to eq 'about 1 month'
      end

      describe 'with a user not attached to a scoring profile' do
        let!(:tracked_user) do
          fixtures.user('test@example.com', 1)
        end

        it 'renders nothing' do
          should eq nil
        end
      end
    end
  end
end
