require 'rails_helper'

FactoryBot.factories.each do |factory|
  RSpec.describe "The #{factory.name} factory" do
    if factory.name == :score || factory.name == :connection_authorization
      let(:qapi_endpoint) { "#{ENV['KM_QUERY_API_URI']}/v3/queries/validate" }
      let(:status) { 200 }
      let(:response) { { status: status } }

      before do
        stub_request(:post, qapi_endpoint).to_return(status: status, body: response.to_json)
      end
    end

    it 'is valid' do
      expect(create(factory.name)).to be_valid
    end
  end
end
