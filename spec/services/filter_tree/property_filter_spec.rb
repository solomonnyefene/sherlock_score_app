require 'rails_helper'

RSpec.xdescribe FilterTree::PropertyFilter do
  let(:type) { 'property' }

  it_behaves_like :particle_filters

  describe 'validations' do
    let(:type) { 'property' }
    let(:property_index) { 37 }

    before(:each) do
      seed_trait(id: 37, name: 'foo')
    end

    subject { described_class.new(type: type, property: property_index, db: db, timezone: 'UTC') }

    context 'when type is property' do
      it 'is valid' do
        expect(subject.valid?).to eq true
      end
    end

    context 'when type is not property' do
      let(:type) { 'wutang' }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include 'Type is invalid'
      end
    end

    context 'when property is absent' do
      let(:property_index) { nil }

      it 'is invalid' do
        expect(subject.valid?).to eq false
      end

      it 'includes a descriptive error message' do
        subject.valid?

        expect(subject.errors.full_messages).to include "Property can't be blank"
      end
    end
  end
end
