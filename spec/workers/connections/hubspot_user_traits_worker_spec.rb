require 'rails_helper'

RSpec.describe Connections::HubspotContactTraitsWorker do
  describe '#perform' do
    let(:owner) do
      {
        'email' => 'test1@example.com',
        'firstName' => 'First',
        'lastName' => 'Last'
      }
    end
    let(:params) do
      {
        'api_key' => '123',
        'credentials' => {
          'access_token' => 'abc',
          'refresh_token' => '123'
        },
        'email' => 'test@example.com',
        'tracking_id' => '1'
      }
    end
    let(:user) do
      {
        'profile-url' => 'https://hubspot.com',
        'properties' => {
          'hubspot_owner_id' => {
            'value' => '1'
          },
          'lifecyclestage' => {
            'value' => 'customer'
          }
        },
        'vid' => 1
      }
    end

    subject { described_class.new.perform(params) }

    before do
      allow_any_instance_of(Providers::Hubspot::Connection)
        .to receive(:find_by_email).and_return(user)
      allow_any_instance_of(Providers::Hubspot::Connection)
        .to receive(:find_owner_by_id).and_return(owner)
      allow_any_instance_of(Providers::Sherlock).to receive(:update_user)
    end

    xit 'tracks the Hubspot ID and URL as custom traits' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_user)
        .with('1', a_hash_including(
                     hubspot_id: 1,
                     hubspot_owner_name: 'First Last',
                     hubspot_owner_email: 'test1@example.com',
                     hubspot_profile_url: 'https://hubspot.com'
                   ))
      subject
    end

    xit 'tracks the Hubspot lifecycle stage as a custom trait' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_user)
        .with('1', a_hash_including(hubspot_lifecycle_stage: 'customer'))
      subject
    end

    describe 'when there is no matching user' do
      before do
        allow_any_instance_of(Providers::Hubspot::Connection)
          .to receive(:find_by_email).and_return(nil)
      end

      it 'does not track anything' do
        expect_any_instance_of(Providers::Sherlock)
          .not_to receive(:update_user)
        subject
      end
    end

    describe 'when there is no email' do
      let(:params) { {} }

      xit 'does not track anything' do
        expect_any_instance_of(Providers::Sherlock)
          .not_to receive(:update_user)
        subject
      end
    end

    describe 'when there is no owner ID' do
      let(:user) do
        {
          'profile-url' => 'https://hubspot.com',
          'properties' => {},
          'vid' => 1
        }
      end

      xit "doesn't track the Hubspot owner" do
        expect_any_instance_of(Providers::Sherlock)
          .to receive(:update_user)
          .with('1', a_hash_including(
                       hubspot_id: 1,
                       hubspot_profile_url: 'https://hubspot.com'
                     ))
        subject
      end
    end

    describe 'when there are no properties' do
      let(:user) do
        {
          'profile-url' => 'https://hubspot.com',
          'vid' => 1
        }
      end

      xit "doesn't track the Hubspot owner" do
        expect_any_instance_of(Providers::Sherlock)
          .to receive(:update_user)
          .with('1', a_hash_including(
                       hubspot_id: 1,
                       hubspot_profile_url: 'https://hubspot.com'
                     ))
        subject
      end
    end

    describe 'with an invalid looking email address' do
      let(:params) do
        {
          'api_key' => '123',
          'credentials' => {
            'access_token' => 'abc',
            'refresh_token' => '123'
          },
          'email' => 'example.com',
          'tracking_id' => '1'
        }
      end

      it "doesn't try to find the user in Hubspot" do
        expect_any_instance_of(Providers::Hubspot::Connection)
          .not_to receive(:find_by_email)
      end
    end
  end
end
