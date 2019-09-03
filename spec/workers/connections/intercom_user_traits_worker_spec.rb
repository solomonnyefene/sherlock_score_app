require 'rails_helper'

RSpec.describe Connections::IntercomUserTraitsWorker do
  describe '#perform' do
    let(:params) do
      {
        'access_token' => 'abc',
        'api_key' => '123',
        'email' => 'test@example.com',
        'tracking_id' => '1'
      }
    end
    let(:user) { double :user, app_id: '123', id: 456 }

    subject { described_class.new.perform(params) }

    before do
      allow_any_instance_of(Providers::Intercom)
        .to receive(:find_user_by_email).and_return(user)
      allow_any_instance_of(Providers::Sherlock).to receive(:update_user)
    end

    it 'tracks the Intercom ID as a custom trait' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_user)
        .with('1', a_hash_including(intercom_id: user.id))
      subject
    end

    it 'tracks the Intercom app ID as a custom trait' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_user)
        .with('1', a_hash_including(intercom_app_id: user.app_id))
      subject
    end

    describe 'when there is no matching Intercom user' do
      before do
        allow_any_instance_of(Providers::Intercom)
          .to receive(:find_user_by_email).and_return(nil)
      end

      it 'does not track anything' do
        expect_any_instance_of(Providers::Sherlock)
          .not_to receive(:update_user)
        subject
      end
    end
  end
end
