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
        sherlock_example_activation
        sherlock_example_adoption_recent
        sherlock_example_adoption_ever
        sherlock_example_lastactive
        sherlock_example_score
        sherlock_example_segments
      ]
    end
    let(:score_name) { 'Example' }

    subject do
      described_class.run(
        client: client,
        score_name: score_name
      )
    end

    xit { should eq true }

    describe 'with a missing property' do
      before do
        allow(client)
          .to receive(:find_all_properties)
          .and_return(required_properties[1..-1])
      end

      xit 'creates the missing property' do
        expect(client)
          .to receive(:create_property)
          .with(
            display_name: 'Activation Rate (Example)',
            name: "#{score_name.downcase}_activation",
            type: :number
          )
        subject
      end
    end

    describe 'with a missing property group' do
      before do
        allow(client).to receive(:find_all_property_groups).and_return([])
      end

      xit 'creates the missing property group' do
        expect(client).to receive(:create_property_group)
        subject
      end
    end

    describe 'with a missing company property group' do
      before do
        allow(client)
          .to receive(:find_all_company_property_groups).and_return([])
      end

      xit 'creates the missing property group' do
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

      xit 'creates the missing property' do
        expect(client)
          .to receive(:create_company_property)
          .with(
            display_name: 'Activation Rate (Example)',
            name: "#{score_name.downcase}_activation",
            type: :number
          )
        subject
      end

      describe 'and a score_name containing invalid characters' do
        let(:score_name) { 'Example+-' }

        xit 'removes the invalid characters' do
          expect(client)
            .to receive(:create_company_property)
            .with(
              display_name: 'Activation Rate (Example+-)',
              name: "example_activation",
              type: :number
            )
          subject
        end
      end
    end
  end
end
