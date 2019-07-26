require 'rails_helper'

RSpec.describe Providers::Hubspot::CheckSetup do
  describe '.run' do
    let(:required_properties) do
      %(
         sherlock_example_engagement_score
         sherlock_example_activation_rate
         sherlock_example_adoption_rate
       )
    end
    let(:score_name) { 'example' }

    subject do
      described_class.run(
        client: client,
        score_name: score_name
      )
    end

    describe 'when the property group and properties have been created' do
      let(:client) do
        double :client,
               find_all_property_groups: %(sherlock),
               find_all_properties: required_properties
      end

      it { should eq true }
    end

    describe 'with a missing property' do
      let(:client) do
        double :client,
               find_all_property_groups: %(sherlock),
               find_all_properties: %(
                 sherlock_example_activation_rate
                 sherlock_example_adoption_rate
               )
      end

      it 'creates the missing property' do
        expect(client)
          .to receive(:create_property)
          .with(name: "#{score_name}_engagement_score")
        subject
      end
    end

    describe 'with a missing property group' do
      let(:client) do
        double :client,
               find_all_property_groups: [],
               find_all_properties: required_properties
      end

      it 'creates the missing property group' do
        expect(client).to receive(:create_property_group)
        subject
      end
    end
  end
end
