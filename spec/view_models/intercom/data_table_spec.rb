require 'rails_helper'

RSpec.describe Intercom::DataTable do
  describe '.new' do
    let(:params) {}

    subject { described_class.new(params) }

    it 'requires an argument' do
      expect { described_class.new }.to raise_error ArgumentError
    end

    it 'requires an Array of Hashes to convert into a data table' do
      expect { subject }.to raise_error Intercom::InvalidType
    end

    describe '#render' do
      let(:result) { described_class.new(params).render }

      describe 'with an object having a single key/value pair' do
        let(:params) { [{ score: 1 }] }

        it 'returns an object with a type of data-table' do
          expect(result[:type]).to eq 'data-table'
        end

        it 'returns an array of items' do
          expect(result[:items].size).to eq 1
        end

        it 'returns each items as a field value' do
          expect(result[:items][0]).to eq({
            type: 'field-value',
            field: 'Score',
            value: '1'
          })
        end
      end

      describe 'with a key containing an underscore' do
        let(:params) { [{ active_users: 1 }] }

        it 'converts the key to titlecase' do
          expect(result[:items][0][:field]).to eq 'Active Users'
        end
      end
    end
  end
end
