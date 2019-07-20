require 'rails_helper'

RSpec.describe Providers::Hubspot do
  let(:params) { { access_token: '123' } }

  describe '.new' do
    describe 'without an access token' do
      it 'raises an error' do
        expect { described_class.new(params.except(:access_token)) }
          .to raise_error(ArgumentError)
      end
    end
  end
end
