require 'rails_helper'

RSpec.describe TrackedUserWithEmailQuery do
  let!(:product) { create :product }
  let!(:score) { create :score, product: product }
  let!(:tracked_user) do
    fixtures
      .user('1')
      .traits(email: 'test@example.com')
      .profiles(profile)
  end
  let!(:no_email) do
    fixtures
      .user('2')
      .profiles(profile)
  end
  let(:profile) { fixtures.profile(score.id) }

  describe '#all' do
    subject do
      product.query do |query|
        described_class
          .new(query: query, score_ids: product.scores.map(&:id))
          .all
      end
    end

    it 'returns the tracked_user' do
      should eq [{ email: 'test@example.com', tracking_id: '1' }]
    end

    describe 'when the same user matches 2 profiles' do
      let!(:another_score) { create :score, product: product }
      let!(:tracked_user) do
        fixtures
          .user('1')
          .traits(email: 'test@example.com')
          .profiles(profile, another_profile)
      end
      let(:another_profile) { fixtures.profile(another_score.id) }

      it 'returns the tracked_user without duplicates' do
        should eq [{ email: 'test@example.com', tracking_id: '1' }]
      end
    end
  end
end
