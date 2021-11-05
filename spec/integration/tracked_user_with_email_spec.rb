require 'rails_helper'

RSpec.describe TrackedUserWithEmailQuery do
  let!(:product) { create :product }
  let!(:score) { create :score, product: product }
  let!(:tracked_user) do
    fixtures
      .user('1')
      .group(group)
      .profiles(profile)
      .traits(email: 'test@example.com')
  end
  let!(:no_email) do
    fixtures
      .user('2')
      .profiles(profile)
  end
  let(:group) { fixtures.group('test') }
  let(:profile) { fixtures.profile(score.id) }

  describe '#all' do
    subject do
      product.query do |query|
        described_class
          .new(query: query, score_ids: product.scores.map(&:id))
          .all
      end
    end

    xit 'returns the tracked_user' do
      should eq [{ email: 'test@example.com', group_tracking_id: 'test', tracking_id: '1' }]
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

      xit 'returns the tracked_user without duplicates' do
        should eq [{ email: 'test@example.com', group_tracking_id: nil, tracking_id: '1' }]
      end
    end
  end
end
