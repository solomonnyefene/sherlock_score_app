require 'rails_helper'

RSpec.describe Connections::RefreshWorker do
  let(:score) { create :score }
  let(:worker) { Connections::IntercomFanoutWorker }

  before do
    allow(worker).to receive(:perform_at)
    Timecop.freeze(Time.zone.now)
  end

  after do
    Timecop.return
  end

  subject do
    described_class.new.perform(
      integrations: %i[intercom],
      score_id: score.id
    )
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

    describe 'with an active integration' do
      let!(:subscription) { create :subscription, account: score.product.account }

      before do
        subject
      end

      it 'calls the matching worker for that score' do
        expect(worker)
          .to have_received(:perform_at)
      end

      it 'sets the worker to run now' do
        expect(worker)
          .to have_received(:perform_at)
          .with(Time.zone.now.to_f, kind_of(Hash))
      end

      it 'sends the connection_authorization_id to the worker' do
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
        expect(worker)
          .to have_received(:perform_at)
          .with(kind_of(Float), a_hash_including(score_id: score.id))
      end

      it 'sends the score name to the worker' do
        expect(worker)
          .to have_received(:perform_at)
          .with(kind_of(Float), a_hash_including(score_name: score.name))
      end

      it 'sends the users who have a score change to the worker' do
        expect(worker)
          .to have_received(:perform_at)
          .with(
            kind_of(Float),
            a_hash_including(users: [a_hash_including('tracking_id' => '1')])
          )
      end

      it 'sends the groups who have a score change to the worker' do
        expect(worker)
          .to have_received(:perform_at)
          .with(
            kind_of(Float),
            a_hash_including(groups: [a_hash_including('tracking_id' => 'Test')])
          )
      end
    end

    describe 'when the account is cancelled' do
      let!(:subscription) { create :subscription, account: score.product.account, status: :canceled }

      before do
        allow_any_instance_of(described_class).to receive(:log)
      end

      it 'stops the worker' do
        subject
        expect(worker).not_to have_received(:perform_at)
      end

      it 'logs a message' do
        expect_any_instance_of(described_class).to receive(:log)
        subject
      end
    end

    describe 'when running a full sync' do
      let!(:subscription) { create :subscription, account: score.product.account }

      before do
        described_class.new.perform(
          full: true,
          integrations: %i[intercom],
          score_id: score.id
        )
      end

      it 'sends all the users to the worker' do
        expect(worker)
          .to have_received(:perform_at)
          .with(
            kind_of(Float),
            a_hash_including(
              users: [
                a_hash_including('tracking_id' => '1'),
                a_hash_including('tracking_id' => '2')
              ]
            )
          )
      end

      it 'sends the groups who have a score change to the worker' do
        expect(worker)
          .to have_received(:perform_at)
          .with(
            kind_of(Float),
            a_hash_including(
              groups: [
                a_hash_including('tracking_id' => 'Test'),
                a_hash_including('tracking_id' => 'no-change')
              ]
            )
          )
      end
    end
  end
end
