# == Schema Information
#
# Table name: connections
#
#  id                          :bigint           not null, primary key
#  score_id                    :integer          not null
#  connection_authorization_id :integer          not null
#  custom_segment_id           :integer
#  config                      :json
#  active                      :boolean          default(TRUE), not null
#  default_segment             :integer
#  product_id                  :integer
#  integration                 :string(255)      not null
#
require 'rails_helper'

RSpec.describe Connection, type: :model do
  it { should belong_to :connection_authorization }
  it { should belong_to :product }
  it { should belong_to :score }

  it { should validate_presence_of :connection_authorization_id }
  it { should validate_presence_of :score_id }
  it { should validate_presence_of :product_id }
  xit do
    should validate_inclusion_of(:integration)
      .in_array(Connection::VALID_INTEGRATIONS)
      .with_message('must be one of: appcues, hubspot, intercom, salesforce, segment, slack')
  end

  context 'scopes' do
    let(:score) do
      create(:score, config: {
        lookback: 604_800_000,
        event_weights: [
          {
            weight: 1,
            filter: {
              type: 'event',
              event: 'visited site'
            }
          }
        ]
      })
    end

    describe '.active' do
      let!(:inactive) { create(:connection, score: score, active: false) }
      let!(:active) { create(:connection, score: score, active: true) }

      subject { Connection.active }

      it 'returns only active connections' do
        should eq [active]
      end
    end

    describe '.connectable' do
      subject { Connection.connectable }

      %w[
        appcues
        hubspot
        intercom
        salesforce
        segment
        slack
      ].each do |name|
        let!(name.to_sym) { create(:connection, score: score, integration: name) }

        it { should include send(name.to_sym) }
      end
    end
  end
end
