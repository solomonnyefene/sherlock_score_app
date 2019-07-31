require 'rails_helper'

RSpec.describe Providers::Hubspot::CheckSetup do
  describe '.run' do
    let(:client) do
      double :client,
             find_all_company_property_groups: %w[sherlock],
             find_all_company_properties: required_properties,
             find_all_property_groups: %w[sherlock],
             find_all_properties: required_properties
    end

    let(:required_properties) do
      %w[
        sherlock_example_engagement_score
        sherlock_example_activation_rate
        sherlock_example_adoption_rate
      ]
    end
    let(:score_name) { 'example' }

    subject do
      described_class.run(
        client: client,
        score_name: score_name
      )
    end

    it { should eq true }

    describe 'with a missing property' do
      before do
        allow(client)
          .to receive(:find_all_properties)
          .and_return(required_properties[1..2])
      end

      it 'creates the missing property' do
        expect(client)
          .to receive(:create_property)
          .with(name: "#{score_name}_engagement_score")
        subject
      end
    end

    describe 'with a missing property group' do
      before do
        allow(client).to receive(:find_all_property_groups).and_return([])
      end

      it 'creates the missing property group' do
        expect(client).to receive(:create_property_group)
        subject
      end
    end

    describe 'with a missing company property group' do
      before do
        allow(client)
          .to receive(:find_all_company_property_groups).and_return([])
      end

      it 'creates the missing property group' do
        expect(client).to receive(:create_company_property_group)
        subject
      end
    end

    describe 'with a missing company property' do
      before do
        allow(client)
          .to receive(:find_all_company_properties)
          .and_return(required_properties[1..2])
      end

      it 'creates the missing property' do
        expect(client)
          .to receive(:create_company_property)
          .with(name: "#{score_name}_engagement_score")
        subject
      end
    end
  end
end
