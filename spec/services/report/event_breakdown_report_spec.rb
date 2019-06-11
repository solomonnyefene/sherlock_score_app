require 'rails_helper'

RSpec.describe Report::EventBreakdownReport do
  describe '.to_csv' do
    let(:events) { [] }

    subject { described_class.to_csv(events) }

    it 'returns a CSV formatted String' do
      is_expected.to eq "\n"
    end

    describe 'with events grouped by user' do
      let(:events) do
        [
          [1, [{ 'user_name' => 'Test', 'user_id' => 1, 'name' => 'sign_up', 'count' => 5 }]]
        ]
      end

      it 'returns a correctly CSV formatted String' do
        is_expected.to eq <<~CSV
          user_id,user_name,sign_up
          1,Test,5
        CSV
      end
    end

    describe 'with multiple events by the same user' do
      let(:events) do
        [
          [
            1,
            [
              { 'user_name' => 'Test', 'user_id' => 1, 'name' => 'sign_up', 'count' => 3 },
              { 'user_name' => 'Test', 'user_id' => 1, 'name' => 'visited_site', 'count' => 2 }
            ]
          ]
        ]
      end

      it 'returns a correctly CSV formatted String' do
        is_expected.to eq <<~CSV
          user_id,user_name,sign_up,visited_site
          1,Test,3,2
        CSV
      end
    end

    describe 'with multiple users doing the same event' do
      let(:events) do
        [
          [1, [{ 'user_name' => 'Test', 'user_id' => 1, 'name' => 'sign_up', 'count' => 3 }]],
          [2, [{ 'user_name' => 'Another', 'user_id' => 2, 'name' => 'sign_up', 'count' => 4 }]]
        ]
      end

      it 'returns a correctly CSV formatted String' do
        is_expected.to eq <<~CSV
          user_id,user_name,sign_up
          1,Test,3
          2,Another,4
        CSV
      end
    end

    describe 'with multiple users doing different events' do
      let(:events) do
        [
          [1, [{ 'user_name' => 'Test', 'user_id' => 1, 'name' => 'sign_up', 'count' => 3 }]],
          [2, [{ 'user_name' => 'Another', 'user_id' => 2, 'name' => 'visited_site', 'count' => 4 }]]
        ]
      end

      it 'returns a correctly CSV formatted String' do
        is_expected.to eq <<~CSV
          user_id,user_name,sign_up,visited_site
          1,Test,3,0
          2,Another,0,4
        CSV
      end
    end

    describe 'with events grouped by group' do
      let(:events) do
        [
          [1, [{ 'group_name' => 'Test', 'group_id' => 1, 'name' => 'sign_up', 'count' => 5 }]]
        ]
      end

      it 'returns a correctly CSV formatted String' do
        is_expected.to eq <<~CSV
          group_id,group_name,sign_up
          1,Test,5
        CSV
      end
    end
  end
end
