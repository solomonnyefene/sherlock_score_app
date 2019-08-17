require 'rails_helper'

RSpec.describe Connections::RefreshWorker do
  let!(:group) do
    fixtures
      .group('Test', 1)
      .users(user)
      .calculations(profile.id, score_change: 1)
  end
  let!(:group_no_change) do
    fixtures.group('no-change', 2).users(user_no_change)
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
      .user('1', 1)
      .profiles(profile)
      .calculations(profile.id, score_change: 1)
  end
  let!(:user_no_change) do
    fixtures
      .user('2', 2)
      .profiles(profile)
  end
  let(:profile) { fixtures.profile(score.id) }
  let(:score) { create :score }
  let(:worker) { Connections::IntercomFanoutWorker }

  describe '#perform' do
    let(:params) do
      {
        integrations: %i[intercom],
        score_id: score.id
      }
    end

    subject { described_class.new.perform(params) }

    describe 'with an active integration' do
      let!(:subscription) { create :subscription, account: score.product.account }

      before do
        allow(worker).to receive(:perform_at)
        Timecop.freeze(Time.zone.now)
        subject
      end

      after do
        Timecop.return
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
        allow(worker).to receive(:perform_at)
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
      let(:params) do
        {
          full: true,
          integrations: %i[intercom],
          score_id: score.id
        }
      end

      before do
        allow(worker).to receive(:perform_at)
        subject
      end

      it 'sends all the users to the worker' do
        expect(worker)
          .to have_received(:perform_at)
          .with(
            kind_of(Float),
            a_hash_including(
              users: [
                a_hash_including('tracking_id' => '2'),
                a_hash_including('tracking_id' => '1')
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
                a_hash_including('tracking_id' => 'no-change'),
                a_hash_including('tracking_id' => 'Test')
              ]
            )
          )
      end
    end
  end

  describe '.perform_async' do
    subject { described_class.perform_async({ score_id: score.id }) }

    describe 'with an active integration' do
      let!(:subscription) { create :subscription, account: score.product.account }

      before do
        allow(worker).to receive(:perform_at)
      end

      it 'does not error' do
        expect { subject }.not_to raise_error
      end
    end
  end
end
