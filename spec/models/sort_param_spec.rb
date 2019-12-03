require 'rails_helper'

RSpec.describe SortParam do
  let(:attributes) do
    {
      format: :json,
      params: params
    }
  end
  let(:instance) { described_class.new(attributes) }
  let(:default_params) do
    {
      by: :tenure,
      limit: 1,
      offset: 1,
      order: :asc
    }
  end

  describe '#to_h' do
    let(:params) { default_params }

    subject { instance.to_h }

    it do
      is_expected.to eq({
        desc: false,
        limit: 1,
        offset: 1,
        order_by: :tenure
      })
    end

    describe 'without :by' do
      let(:params) { default_params.except(:by) }

      it { should include(order_by: :score) }
    end

    describe 'without :limit' do
      let(:params) { default_params.except(:limit) }

      it { should include(limit: 50) }
    end

    describe 'without :offset' do
      let(:params) { default_params.except(:offset) }

      it { should include(offset: 0) }
    end

    describe 'without :order' do
      let(:params) { default_params.except(:order) }

      it { should include(desc: true) }
    end
  end
end
