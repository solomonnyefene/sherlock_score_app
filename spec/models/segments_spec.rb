require 'rails_helper'

RSpec.describe Segment do
  describe 'associations' do
    it { expect(subject).to belong_to :product }
    it { expect(subject).to belong_to :created_by_user }
  end

  describe 'validations' do
    it { expect(subject).to validate_presence_of :product_id }
    it { expect(subject).to validate_presence_of :created_by_user_id }
    it { expect(subject).to validate_presence_of :name }
    it { expect(subject).to validate_presence_of :filter_definition }
  end
end
