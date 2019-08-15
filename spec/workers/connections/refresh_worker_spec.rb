require 'rails_helper'

RSpec.describe Connections::RefreshWorker do
  before do
    Timecop.freeze(Time.zone.now)
  end

  after do
    Timecop.return
  end

  describe '.perform' do
    let!(:group) do
      fixtures
        .group('Test')
        .users(user)
        .calculations(profile.id, score_change: 1)
    end
    let!(:group_no_change) do
      fixtures.group('no-change').users(user_no_change)
    end
    let!(:score_connection) do
      create :connection,
        active: true,
        integration: 'intercom',
        product: score.product,
        score: score
    end
    let!(:subscription) { create :subscription, account: score.product.account }
    let!(:user) do
      fixtures
        .user('1')
        .profiles(profile)
        .calculations(profile.id, score_change: 1)
    end
    let!(:user_no_change) do
      fixtures
        .user('2')
        .profiles(profile)
    end
    let(:profile) { fixtures.profile(score.id) }
    let(:score) { create :score }
    let(:worker) { spy :worker }

    subject do
      described_class.new.perform(score.id, { intercom: worker })
    end

    it 'calls the matching worker for that score' do
      subject
      expect(worker).to have_received(:perform_at)
    end

    it 'sets the worker to run now' do
      subject
      expect(worker)
        .to have_received(:perform_at)
        .with(Time.zone.now.to_f, kind_of(Hash))
    end

    it 'sends the connection_authorization_id to the worker' do
      subject
      expect(worker)
        .to have_received(:perform_at)
        .with(
          kind_of(Float),
          a_hash_including(
            connection_authorization_id: score_connection.connection_authorization.id
          )
        )
    end

    it 'sends score_id to the worker' do
      subject
      expect(worker)
        .to have_received(:perform_at)
        .with(kind_of(Float), a_hash_including(score_id: score.id))
    end

    it 'sends the score name to the worker' do
      subject
      expect(worker)
        .to have_received(:perform_at)
        .with(kind_of(Float), a_hash_including(score_name: score.name))
    end

    it 'sends the users who have a score change to the worker' do
      subject
      expect(worker)
        .to have_received(:perform_at)
        .with(
          kind_of(Float),
          a_hash_including(users: [a_hash_including('tracking_id' => '1')])
        )
    end

    it 'sends the groups who have a score change to the worker' do
      subject
      expect(worker)
        .to have_received(:perform_at)
        .with(
          kind_of(Float),
          a_hash_including(groups: [a_hash_including('tracking_id' => 'Test')])
        )
    end

    describe 'when the account is cancelled' do
      before do
        allow_any_instance_of(described_class).to receive(:log)
        score.product.account.subscription.update(status: :canceled)
      end

      it 'stops the worker' do
        expect(worker).not_to receive(:perform_at)
        subject
      end

      it 'logs a message' do
        expect_any_instance_of(described_class).to receive(:log)
        subject
      end
    end
  end
end
