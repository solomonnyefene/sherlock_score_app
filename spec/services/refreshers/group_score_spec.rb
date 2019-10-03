require 'rails_helper'

RSpec.describe Refreshers::GroupScore do
  let!(:score) { create(:score, product: product) }
  let(:group) { fixtures.group('acme') }
  let(:instance) { described_class.new(score, connection) }
  let(:product) { create(:product) }
  let!(:profile) do
    fixtures.profile(score.id).weights(visited_site: 1)
  end
  let(:today) { Time.now.utc.to_i / 86_400 }

  describe '#refresh' do
    describe '->last_seen' do
      subject do
        fixtures
          .select(:group_calculations, :last_seen)
          .first[:last_seen]
      end

      describe 'with the most recent event today' do
        let!(:user) do
          fixtures
            .user('1')
            .events_by_day(visited_site: [0])
            .group(group)
            .profiles(profile)
        end

        before { instance.refresh }

        it { should eq today }
      end

      describe 'with the most recent event outside the lookback window' do
        let!(:user) do
          fixtures
            .user('1')
            .events_by_day(visited_site: [-15])
            .group(group)
            .profiles(profile)
        end

        before { instance.refresh }

        it { should eq(15.days.ago.to_i / 86_400) }
      end
    end
  end
end
