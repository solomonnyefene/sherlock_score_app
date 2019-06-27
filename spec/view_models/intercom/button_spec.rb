require 'rails_helper'

RSpec.describe Intercom::Button do
  describe '#render' do
    let(:default_params) { { id: 'view', label: 'Button' } }
    let(:params) { default_params }

    subject { described_class.new(params).render }

    it 'sets the type as button' do
      expect(subject[:type]).to eq 'button'
    end

    it 'defaults the style to link' do
      expect(subject[:style]).to eq 'link'
    end

    describe 'when providing a style' do
      let(:params) { default_params.merge(style: 'secondary') }

      it 'sets the style' do
        expect(subject[:style]).to eq 'secondary'
      end
    end

    describe 'when providing a style that isn\'t supported' do
      let(:params) { default_params.merge(style: 'custom') }

      it 'raises an error' do
        expect { subject }
          .to raise_error 'style must be one of: link, primary, secondary'
      end
    end

    it 'defaults the action to submit' do
      expect(subject[:action]).to eq({ type: 'submit' })
    end

    it 'sets the ID to the one provided' do
      expect(subject[:id]).to eq params[:id]
    end

    describe 'without an ID' do
      let(:params) { default_params.merge(id: nil) }

      it 'raises an error' do
        expect { subject }.to raise_error 'ID is required'
      end
    end

    describe 'when providing a URL' do
      let(:params) { default_params.merge(url: url) }
      let(:url) { 'https://sherlockscore.com' }

      it 'sets the action as a URL' do
        expect(subject[:action]).to eq({
          type: 'url',
          url: url
        })
      end
    end

    it 'sets the label' do
      expect(subject[:label]).to eq params[:label]
    end

    describe 'without a label' do
      let(:params) { default_params.merge(label: nil) }

      it 'raises an error' do
        expect { subject }.to raise_error 'label is required'
      end
    end
  end
end
