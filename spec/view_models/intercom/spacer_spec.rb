require 'rails_helper'

RSpec.describe Intercom::Spacer do
  describe '#render' do
    subject { described_class.new.render }

    it 'sets the type to spacer' do
      expect(subject[:type]).to eq 'spacer'
    end

    it 'defaults to the small size' do
      expect(subject[:size]).to eq 's'
    end

    describe 'when passed a size parameter' do
      subject { described_class.new('xs').render }

      it 'sets the size correctly' do
        expect(subject[:size]).to eq 'xs'
      end
    end
  end
end
