require 'rails_helper'

RSpec.describe Providers::Copper::Helper do
  let(:user) do
    {
      'id' => 123,
      'email' => 'user@bar.com',
      'traits' => {
        'copper_entity_type' => 'person',
      }
    }
  end

  let(:user2) do
    {
      'id' => 456,
      'email' => 'user@bar.com',
      'traits' => {
        'copper_entity_type' => 'person',
      }
    }
  end

  let(:lead) do
    {
      'id' => 789,
      'email' => 'lead@bar.com',
      'traits' => {
        'copper_entity_type' => 'lead',
      }
    }
  end

  let(:entities) { [user, lead, user2] }

  let(:params) do
    {
      'users' => entities
    }
  end

  let(:helper) { Providers::Copper::Helper.new(params) }

  before { helper.partition_leads_from_users! }

  describe '.partition_leads_from_users!' do
    it 'filters leads from persons' do
      expect(helper.leads).to   eq([lead])
      expect(helper.persons).to eq([user])
    end

    it 'dedupes users by email' do
      expect(params['users']).to    include(user, user2)
      expect(helper.persons).to     include(user)
      expect(helper.persons).not_to include(user2)
    end
  end

  describe '.previously_enqueued_this_period?' do
    # memory store is per process and therefore no conflicts in parallel tests
    let(:memory_store) { ActiveSupport::Cache.lookup_store(:memory_store) }
    let(:cache) { Rails.cache }

    before do
      allow(Rails).to receive(:cache).and_return(memory_store)
      Rails.cache.clear
    end

    it 'returns false if not seen within past 10 hours' do
      expect(helper.previously_enqueued_this_period?(helper.leads, 'lead')).to eq(false)
    end

    it 'returns true if seen within past 10 hours' do
      expect(helper.previously_enqueued_this_period?(helper.persons, 'person')).to eq(false)
      expect(helper.previously_enqueued_this_period?(helper.persons, 'person')).to eq(true)

      Timecop.travel 11.hours
      expect(helper.previously_enqueued_this_period?(helper.persons, 'person')).to eq(false)
    end
  end
end
