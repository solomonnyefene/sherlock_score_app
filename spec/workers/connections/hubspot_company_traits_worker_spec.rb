require 'rails_helper'

RSpec.describe Connections::HubspotCompanyTraitsWorker do
  describe '#perform' do
    let(:company) do
      {
        'portalId' => '543',
        'properties' => {
          'hubspot_owner_id' => {
            'value' => '1'
          },
          'lifecyclestage' => {
            'value' => 'trial'
          }
        }
      }
    end
    let(:contact) do
      {
        'properties' => {
          'associatedcompanyid' => {
            'value' => 'company'
          }
        }
      }
    end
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
        'group_tracking_id' => 'test'
      }
    end

    subject { described_class.new.perform(params) }

    before do
      allow_any_instance_of(Providers::Hubspot::Connection)
        .to receive(:find_by_email).and_return(contact)
      allow_any_instance_of(Providers::Hubspot::Connection)
        .to receive(:find_company).and_return(company)
      allow_any_instance_of(Providers::Hubspot::Connection)
        .to receive(:find_owner_by_id).and_return(owner)
      allow_any_instance_of(Providers::Sherlock).to receive(:update_group)
    end

    xit 'tracks the Hubspot Company account owner as a custom trait' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_group)
        .with(
          'test',
          a_hash_including(hubspot_owner_name: 'First Last')
        )
      subject
    end

    xit 'tracks the Hubspot portal ID' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_group)
        .with(
          'test',
          a_hash_including(hubspot_portal_id: '543')
        )
      subject
    end

    xit 'tracks the Hubspot profile URL' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_group)
        .with(
          'test',
          a_hash_including(hubspot_profile_url: 'https://app.hubspot.com/contacts/543/company/company')
        )
      subject
    end

    xit 'tracks the Hubspot lifecycle stage' do
      expect_any_instance_of(Providers::Sherlock)
        .to receive(:update_group)
        .with(
          'test',
          a_hash_including(hubspot_lifecycle_stage: 'trial')
        )
      subject
    end
  end
end
