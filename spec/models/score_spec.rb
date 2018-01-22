require 'rails_helper'

RSpec.describe Score do
  describe 'associations' do
    it { expect(subject).to belong_to :product }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :product }
    it { expect(subject).to validate_presence_of :config }

    describe 'config' do
      let(:config) { {} }
      let(:qapi_endpoint) { "#{ENV['KM_QUERY_API_URI']}/v3/queries/validate" }
      let(:status) { 200 }
      let(:response) { { status: status } }

      subject { build(:score) }

      before :each do
        stub_request(:post, qapi_endpoint).to_return(status: status, body: response.to_json)
      end

      context 'when config is invalid' do
        let(:status) { 400 }
        let(:response) do
          {
            status: status,
            messages: [
              'Too many weighted events (max is 20)',
              'Event weights contain duplicate filters'
            ]
          }
        end

        subject { build(:score, config: { lookback: 123 }) }

        it 'is invalid' do
          expect(subject.valid?).to eq false
        end

        it 'has descriptive error messages' do
          subject.valid?

          expect(subject.errors.full_messages).to eq(
            [
              'Lookback in days must be one of 1, 7, 30',
              'Too many weighted events (max is 20)',
              'Event weights contain duplicate filters'
            ]
          )
        end
      end

      context 'when config is valid' do
        it 'is valid' do
          expect(subject.valid?).to eq true
        end
      end
    end
  end
end
