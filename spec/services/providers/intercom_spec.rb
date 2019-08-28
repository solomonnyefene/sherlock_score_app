require 'rails_helper'

RSpec.describe Providers::Intercom do
  let(:instance) { described_class.new(token) }
  let(:token) { '123' }

  describe '#find_user_by_email' do
    let(:body) { Hashie::Mash.new(users: [user]) }
    let(:email) { 'email@example.com' }
    let(:user) { Hashie::Mash.new(id: 'abc') }

    before do
      allow_any_instance_of(described_class)
        .to receive(:get).and_return(double(body: body))
    end

    subject { instance.find_user_by_email(email) }

    it { should eq user }

    it 'requires an email address' do
      expect { instance.find_user_by_email '' }
        .to raise_error(ArgumentError, 'email is required')
    end

    describe 'when no users match' do
      let(:body) { Hashie::Mash.new(users: []) }

      it { should eq nil }
    end

    describe 'when the API returns an error' do
      let(:body) do
        Hashie::Mash.new(
          errors: Hashie::Array.new.push(
            Hashie::Mash.new(code: :token_unauthorized, message: 'Unauthorized')
          )
        )
      end

      it 'raises an error' do
        expect { subject }.to raise_error(described_class::ConnectionError, 'Unauthorized')
      end
    end
  end
end
