require 'rails_helper'

RSpec.describe Providers::Copper::CheckSetup do
  describe '.run' do
    let(:client) do
      double :client,
             fetch_all_custom_fields: [],
             create_custom_field: {}
    end

    let(:required_properties) do
      %w[
        foo_properties
      ]
    end

    let(:score_name) { 'Example' }

    subject do
      described_class.run(
        client: client,
        score_name: score_name
      )
    end

    it { expect(subject).not_to be_empty }
  end
end
