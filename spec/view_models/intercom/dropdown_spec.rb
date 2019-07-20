require 'rails_helper'

RSpec.describe Intercom::Dropdown do
  let(:default_params) { { id: 'profile', options: [option, option_2] } }
  let(:option) { { id: 1, text: 'One' } }
  let(:option_2) { { id: 2, text: 'Two' } }
  let(:params) { default_params }

  describe '.new' do
    subject { described_class.new(params) }

    it 'requires an ID' do
      expect { described_class.new(params.except(:id)) }
        .to raise_error 'missing keyword: id'
    end

    describe 'when the ID is blank' do
      let(:params) { default_params.merge(id: nil) }

      it 'raises an error' do
        expect { subject }.to raise_error 'ID is required'
      end
    end

    it 'requires an array of options' do
      expect { described_class.new(params.except(:options)) }
        .to raise_error 'missing keyword: options'
    end

    describe 'when options is nil' do
      let(:params) { default_params.merge(options: nil) }

      it 'raises an error' do
        expect { subject }.to raise_error 'options are required'
      end
    end

    describe 'when there is a single option' do
      let(:params) { default_params.merge(options: [option]) }

      it 'raises an error' do
        expect { subject }.to raise_error 'options requires a minimum of 2 items'
      end
    end

    describe 'with 11 options' do
      let(:option) { { id: 1, value: 'One' } }
      let(:params) { default_params.merge(options: Array.new(11) { option }) }

      it 'raises an error' do
        expect { subject }.to raise_error 'options accepts a maximum of 10 items'
      end
    end
  end

  describe '#render' do
    subject { described_class.new(params).render }

    it 'sets the type' do
      expect(subject[:type]).to eq 'dropdown'
    end

    it 'sets the ID as provided' do
      expect(subject[:id]).to eq params[:id]
    end

    it 'sets the action to submit' do
      expect(subject[:action][:type]).to eq 'submit'
    end

    it 'sets the options provided' do
      expect(subject[:options]).to eq(
        [
          { id: '1', text: 'One', type: 'option' },
          { id: '2', text: 'Two', type: 'option' }
        ]
      )
    end

    it 'defaults the current value to the first option' do
      expect(subject[:value]).to eq '1'
    end

    describe 'when provided a value' do
      let(:params) { default_params.merge(value: 2) }

      it 'sets the value' do
        expect(subject[:value]).to eq '2'
      end
    end
  end
end
