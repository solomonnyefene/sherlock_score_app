require 'rails_helper'

RSpec.describe Providers::Sherlock do
  let(:instance) { described_class.new(key) }
  let(:key) { 'example' }

  describe '.new' do
    describe 'without an API key' do
      it 'raises an error' do
        expect { described_class.new '' }
          .to raise_error(ArgumentError, 'missing api_key')
      end
    end
  end

  describe '#update_user' do
    let(:update_user) { instance.update_user(user_id, { custom_trait: true }) }
    let(:user_id) { '1' }

    before do
      Timecop.freeze
    end

    after do
      Timecop.return
    end

    it 'sends the payload in the correct format' do
      expect_any_instance_of(described_class).to receive(:post).with(
        '/v1/users',
        {
          api_key: key,
          timestamp: Time.zone.now.to_datetime.strftime('%Q').to_i,
          traits: {
            custom_trait: true
          },
          user_id: user_id
        }
      )
      update_user
    end
  end

  describe '#update_group' do
    let(:group_id) { '1' }
    let(:update_group) do
      instance.update_group(group_id, { custom_trait: true })
    end

    before do
      Timecop.freeze
    end

    after do
      Timecop.return
    end

    it 'sends the payload in the correct format' do
      expect_any_instance_of(described_class).to receive(:post).with(
        '/v1/groups',
        {
          api_key: key,
          group_id: group_id,
          timestamp: Time.zone.now.to_datetime.strftime('%Q').to_i,
          traits: {
            custom_trait: true
          },
          type: 'group'
        }
      )
      update_group
    end
  end
end
