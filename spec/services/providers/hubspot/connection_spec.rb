require 'rails_helper'

RSpec.describe Providers::Hubspot::Connection do
  let(:instance) { described_class.new(params) }
  let(:params) do
    {
      access_token: '123',
      expires_at: 1.hour.from_now.to_i,
      refresh_token: 'abc'
    }
  end

  describe '.new' do
    describe 'without an access token' do
      it 'raises an error' do
        expect { described_class.new(params.except(:access_token)) }
          .to raise_error(ArgumentError, 'missing keyword: access_token')
      end
    end

    describe 'without a refresh token' do
      it 'raises an error' do
        expect { described_class.new(params.except(:refresh_token)) }
          .to raise_error(ArgumentError, 'missing keyword: refresh_token')
      end
    end
  end

  describe '#find_by_email' do
    let(:body) { { email: email } }
    let(:email) { 'email@example.com' }
    let(:without_email_address) { described_class.new(params).find_by_email(nil) }

    subject { instance.find_by_email(email) }

    it 'requires an email address' do
      expect { without_email_address }
        .to raise_error(ArgumentError, 'email is required')
    end

    describe 'when the access_token is valid' do
      before do
        allow_any_instance_of(described_class)
          .to receive(:get).and_return(double(body: body))
      end

      it { should eq body }
    end

    describe 'when the access_token has expired' do
      let(:params) do
        {
          access_token: 'expired',
          expires_at: 1.minute.ago.to_i,
          refresh_token: 'abc'
        }
      end
      let(:new_token) do
        double :new_token,
               body: {
                 access_token: '456',
                 expires_in: 21600,
                 refresh_token: 'def'
               }
      end
      let(:success) { double :success, body: body }

      before do
        allow_any_instance_of(Faraday::Connection)
          .to receive(:post).and_return(new_token)
        allow_any_instance_of(Faraday::Connection)
          .to receive(:get).and_return(success)
      end

      it { should eq body }
    end
  end

  describe '#create_property_group' do
    let(:client) { double :client, post: double(body: true) }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    subject { instance.create_property_group }

    it 'defaults the group name to sherlock' do
      subject
      expect(client)
        .to have_received(:post)
        .with(
          'properties/v1/contacts/groups',
          a_hash_including(name: 'sherlock')
        )
    end

    it 'defaults the display name to Sherlock' do
      subject
      expect(client)
        .to have_received(:post)
        .with(
          'properties/v1/contacts/groups',
          a_hash_including(displayName: 'Sherlock')
        )
    end
  end

  describe '#create_property' do
    let(:client) { double :client, post: double(body: true) }
    let(:endpoint) { 'properties/v1/contacts/properties' }
    let(:property_params) { { name: 'engagement' } }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    before { instance.create_property(property_params) }

    it 'prefixes the name with `sherlock_`' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(name: "sherlock_#{property_params[:name]}")
        )
    end

    describe 'with an all caps name' do
      let(:property_params) { { name: 'ENGAGEMENT' } }

      it 'downcases the name' do
        expect(client)
          .to have_received(:post)
          .with(
            endpoint,
            a_hash_including(name: "sherlock_#{property_params[:name].downcase}")
          )
      end
    end

    it 'defaults the label to the name' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(label: property_params[:name].titleize)
        )
    end

    describe 'with a display_name' do
      let(:property_params) { { display_name: 'Display Me', name: 'test' } }

      it 'sets the label' do
        expect(client)
          .to have_received(:post)
          .with(endpoint, a_hash_including(label: property_params[:display_name]))
      end
    end

    it 'sets the groupName' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(groupName: 'sherlock')
        )
    end

    it 'sets the field type to number by default' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(fieldType: :number)
        )
    end

    it 'prevents the property use in forms' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(formField: false)
        )
    end

    describe 'when providing a type' do
      let(:property_params) { { name: 'test', type: :string } }

      it 'sets the type' do
        expect(client)
          .to have_received(:post)
          .with(
            endpoint,
            a_hash_including(type: :string)
          )
      end
    end
  end

  describe '#update_contacts' do
    let(:client) { double :client, post: double(body: true) }
    let(:contacts) do
      {
        email: 'test@example.com',
        properties: [
          { property: :engagement, value: 50 }
        ]
      }
    end

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
      instance.update_contacts(contacts)
    end

    it 'posts the contacts to the correct endpoint' do
      expect(client)
        .to have_received(:post).with('contacts/v1/contact/batch', contacts)
    end
  end

  describe '#find_all_properties' do
    let(:client) { double :client, get: double(body: [{ 'name' => 'example' }]) }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    subject { instance.find_all_properties }

    it 'returns an array of property names' do
      should eq ['example']
    end
  end

  describe '#find_all_company_property_groups' do
    let(:client) do
      double :client, get: double(body: [{ 'name' => 'sherlock' }])
    end

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    subject { instance.find_all_company_property_groups }

    it 'returns an array of group names' do
      should eq ['sherlock']
    end
  end

  describe '#create_company_property_group' do
    let(:client) { double :client, post: double(body: true) }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    subject { instance.create_company_property_group }

    it 'defaults the group name to sherlock' do
      subject
      expect(client)
        .to have_received(:post)
        .with(
          'properties/v1/companies/groups',
          a_hash_including(name: 'sherlock')
        )
    end

    it 'defaults the display name to Sherlock' do
      subject
      expect(client)
        .to have_received(:post)
        .with(
          'properties/v1/companies/groups',
          a_hash_including(displayName: 'Sherlock')
        )
    end
  end

  describe '#create_company_property' do
    let(:client) { double :client, post: double(body: true) }
    let(:endpoint) { 'properties/v1/companies/properties' }
    let(:property_params) { { name: 'engagement' } }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    before { instance.create_company_property(property_params) }

    it 'prefixes the name with `sherlock_`' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(name: "sherlock_#{property_params[:name]}")
        )
    end

    describe 'with an all caps name' do
      let(:property_params) { { name: 'ENGAGEMENT' } }

      it 'downcases the name' do
        expect(client)
          .to have_received(:post)
          .with(
            endpoint,
            a_hash_including(name: "sherlock_#{property_params[:name].downcase}")
          )
      end
    end

    it 'sets the label using the name' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(label: property_params[:name].titleize)
        )
    end

    describe 'with a display_name' do
      let(:property_params) { { display_name: 'Display Me', name: 'test' } }

      it 'sets the label' do
        expect(client)
          .to have_received(:post)
          .with(endpoint, a_hash_including(label: property_params[:display_name]))
      end
    end

    it 'sets the groupName' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(groupName: 'sherlock')
        )
    end

    it 'defaults the field type to number' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(fieldType: :number)
        )
    end

    it 'prevents the property use in forms' do
      expect(client)
        .to have_received(:post)
        .with(
          endpoint,
          a_hash_including(formField: false)
        )
    end

    describe 'when passing a type' do
      let(:property_params) { { name: 'test', type: :string } }

      it 'sets the type' do
        expect(client)
          .to have_received(:post)
          .with(
            endpoint,
            a_hash_including(type: :string)
          )
      end
    end
  end

  describe '#find_all_companies' do
    let(:body) do
      double(body: { 'companies' => [{ 'id' => 1 }], 'has-more' => false })
    end
    let(:client) { double :client, get: body }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
    end

    subject { instance.find_all_companies }

    it { should eq [{ 'id' => 1 }] }

    describe 'when the response has more results' do
      let(:body_with_more) do
        double(
          body: {
            'companies' => [{ 'id' => 2 }],
            'has-more' => true,
            'offset' => 1
          }
        )
      end

      before do
        allow(client).to receive(:get).and_return(body_with_more, body)
      end

      it { should eq [{ 'id' => 2 }, { 'id' => 1 }] }
    end
  end

  describe '#find_contacts_by_email' do
    let(:body) { double body: ['a'] }
    let(:client) { double :client, get: body }
    let(:emails) { ['test@example.com', 'abc@example.com'] }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
      instance.find_contacts_by_email(emails)
    end

    it 'calls the batch endpoint' do
      expect(client)
        .to have_received(:get).with('contacts/v1/contact/emails/batch/')
    end
  end

  describe '#update_companies' do
    let(:client) { double :client, post: double(body: true) }
    let(:companies) do
      {
        objectId: 1,
        properties: [
          { name: :engagement, value: 50 }
        ]
      }
    end

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
      instance.update_companies(companies)
    end

    it 'posts the companies to the correct endpoint' do
      expect(client)
        .to have_received(:post)
        .with('companies/v1/batch-async/update', companies)
    end
  end

  describe '#find_owner_by_id' do
    let(:client) { double :client, get: double(body: true) }
    let(:owner) do
      {
        'email' => 'email@example.com',
        'firstName' => 'First',
        'lastName' => 'Last'
      }
    end

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
      instance.find_owner_by_id('1')
    end

    it 'returns the matching owner' do
      expect(client)
        .to have_received(:get)
        .with('owners/v2/owners/1')
    end
  end

  describe '#find_company' do
    let(:client) { double :client, get: double(body: true) }

    before do
      allow_any_instance_of(described_class)
        .to receive(:client).and_return(client)
      instance.find_company('1')
    end

    it 'calls the company endpoint' do
      expect(client)
        .to have_received(:get)
        .with('companies/v2/companies/1')
    end
  end
end
