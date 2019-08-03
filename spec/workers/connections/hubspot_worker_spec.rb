require 'rails_helper'

RSpec.describe Connections::HubspotWorker do
  describe '#perform' do
    let!(:auth) do
      create :connection_authorization,
             credentials: {
               access_token: '123',
               expires_at: 1.hour.from_now.to_i,
               refresh_token: 'abc'
             }
    end
    let(:all_companies) do
      [
        {
          'companyId' => 1,
          'properties' => { 'name' => { 'value' => 'Acme' } }
        }
      ]
    end
    let(:connection) do
      instance_double(
        'Providers::Hubspot::Connection',
        find_all_companies: all_companies,
        update_companies: true,
        update_contacts: true
      )
    end
    let(:group) do
      {
        name: 'Acme',
        score: 0.5
      }
    end
    let(:groups) { [group] }
    let(:params_json) do
      Oj.load({
        connection_authorization_id: auth.id,
        groups: groups,
        score_name: 'example',
        users: users
      }.to_json)
    end
    let(:user) do
      {
        activation_rate: 0.5,
        adoption_rate_recent: 0.25,
        email: 'test@example.com',
        score: 0.75
      }
    end
    let(:users) { [user] }

    before do
      stub_const('Providers::Hubspot::Connection', double(new: connection))
      stub_const('Providers::Hubspot::CheckSetup', double(run: true))
      described_class.new.perform(params_json)
    end

    it 'updates the contacts' do
      expect(connection).to have_received(:update_contacts)
    end

    it 'maps the user to a Hubspot contact' do
      expect(connection)
        .to have_received(:update_contacts)
        .with([
                {
                  email: users[0][:email],
                  properties: [
                    { property: "sherlock_example_score", value: 75.0 },
                    { property: "sherlock_example_activation", value: 50.0 },
                    { property: "sherlock_example_adoption_recent", value: 25.0 },
                    { property: "sherlock_example_adoption_ever", value: 0.0 },
                    { property: "sherlock_example_lastactive", value: "" },
                    { property: "sherlock_example_segments", value: nil }
                  ]
                }
              ])
    end

    describe 'with 101 user records to update' do
      let(:users) { Array.new(101) { user } }

      it 'batches them into 2 API calls' do
        expect(connection).to have_received(:update_contacts).twice
      end
    end

    it 'updates the companies' do
      expect(connection).to have_received(:update_companies)
    end

    it 'maps the group to a Hubspot company' do
      expect(connection)
        .to have_received(:update_companies)
        .with([
                {
                  objectId: 1,
                  properties: [
                    { name: "sherlock_example_score", value: 50.0 },
                    { name: "sherlock_example_activation", value: 0.0 },
                    { name: "sherlock_example_adoption_recent", value: 0.0 },
                    { name: "sherlock_example_adoption_ever", value: 0.0 },
                    { name: "sherlock_example_lastactive", value: "" },
                    { name: "sherlock_example_segments", value: nil }
                  ]
                }
              ])
    end

    describe 'with 101 group records to update' do
      let(:groups) { Array.new(101) { group } }

      it 'batches them into 2 API calls' do
        expect(connection).to have_received(:update_companies).twice
      end
    end

    describe 'when the group name to company ID match fails' do
      let(:all_companies) { [] }

      it "doesn't send a request for that group" do
        expect(connection).not_to have_received(:update_companies)
      end
    end
  end
end
