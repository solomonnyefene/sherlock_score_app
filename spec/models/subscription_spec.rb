require 'rails_helper'

RSpec.describe Subscription do
  describe 'associations' do
    it { expect(subject).to belong_to :account }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :name }
    it { expect(subject).to validate_presence_of :account_id }
    it do
      expect(subject).to validate_inclusion_of(:status).in_array(
        %w[trialing active past_due canceled unpaid]
      )
    end
  end
end
