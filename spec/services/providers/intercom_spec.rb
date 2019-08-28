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
        .to receive(:get).and_return(double(body: body, status: 200))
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

    describe 'when the API call fails' do
      let(:body) do
        Hashie::Mash.new(
          errors: Hashie::Array.new.push(
            Hashie::Mash.new(code: :token_unauthorized, message: 'Unauthorized')
          )
        )
      end

      it 'raises an error' do
        expect { subject }
          .to raise_error(described_class::ConnectionError, 'Unauthorized')
      end
    end

    describe 'when the API returns a TooManyRequests error' do
      let(:body) do
        Hashie::Mash.new(
          errors: Hashie::Array.new.push(
            Hashie::Mash.new(code: :token_unauthorized, message: 'Unauthorized')
          )
        )
      end
      let(:headers) do
        {
          'x-ratelimit-reset' => reset_time
        }
      end
      let(:reset_time) { 1.hour.from_now.to_i }
      let(:status) { 429 }

      before do
        allow_any_instance_of(described_class)
          .to receive(:get)
          .and_return(double(body: body, headers: headers, status: status))
      end

      it 'raises a TryLater error with the limit reset in the error message' do
        expect { subject }
          .to raise_error(described_class::TryLater, reset_time.to_s)
      end
    end
  end
end
