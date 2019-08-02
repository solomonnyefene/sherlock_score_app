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
        Sherlock_Example_Activation
        Sherlock_Example_Adoption_Recent
        Sherlock_Example_Adoption_Ever
        Sherlock_Example_LastActive
        Sherlock_Example_Score
        Sherlock_Example_Segments
      ]
    end
    let(:score_name) { 'Example' }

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
          .and_return(required_properties[1..-1])
      end

      it 'creates the missing property' do
        expect(client)
          .to receive(:create_property)
          .with(name: "#{score_name}_Activation")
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
          .and_return(required_properties[1..-1])
      end

      it 'creates the missing property' do
        expect(client)
          .to receive(:create_company_property)
          .with(name: "#{score_name}_Activation")
        subject
      end
    end
  end
end
