require "rails_helper"

RSpec.describe Alerts::DailyFrequency do
  let(:product) { create(:product, timezone: timezone) }
  let(:score) { create(:score, product: product) }
  let(:connection_authorization) { create(:connection_authorization, product: product, integration: "slack") }

  let(:alert) do
    create(
      :alert,
      channel: "slack",
      connection_authorization: connection_authorization,
      created_at: created_at.nil? ? nil : Time.at(created_at),
      custom_filter: { type: "and", operands: [{ type: "event", event: "visited_site" }] },
      delivered_at: delivered_at.nil? ? nil : Time.at(delivered_at),
      filter_type: "custom",
      frequency: "daily",
      name: "Best alert",
      product: product,
      refreshed_at: refreshed_at.nil? ? nil : Time.at(refreshed_at),
      scope: "user",
      score: score,
      slack_channel_id: "12345"
    )
  end

  let(:refreshed_at) { nil }
  let(:delivered_at) { nil }
  let(:created_at) { now - 48.hours }

  let(:now) { 1_553_400_000 } # 2019-03-24T04:00:00Z

  let(:timezone) { "UTC" }

  let(:frequency) { described_class.new(alert, connection, Time.at(now)) }

  describe "#deliver?" do
    subject { frequency.deliver? }

    let(:eight_hours_earlier) { now - 8.hours }
    let(:twenty_hours_earlier) { now - 20.hours }

    context "when the timezone is UTC" do
      # do not deliver, since it's 4am in UTC

      context "when the message has never been delivered" do
        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the alert was updated today" do
        let(:created_at) { now - 1.hour }

        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the message was delivered 8 hours earlier" do
        let(:delivered_at) { eight_hours_earlier }

        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the message was delivered 20 hours earlier" do
        let(:delivered_at) { twenty_hours_earlier }

        it "is false" do
          expect(subject).to be false
        end
      end
    end

    context "when the timezone is US/Pacific" do
      # deliver since it's 9pm, but only if there hasn't been a delivery today already

      let(:timezone) { "US/Pacific" }

      context "when the message has never been delivered" do
        it "is true" do
          expect(subject).to be true
        end
      end

      context "when the alert was updated today" do
        let(:created_at) { now - 1.hour }

        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the message was delivered 8 hours earlier" do
        let(:delivered_at) { eight_hours_earlier }

        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the message was delivered 20 hours earlier" do
        let(:delivered_at) { twenty_hours_earlier }

        it "is false" do
          expect(subject).to be false
        end
      end
    end

    context "when the timezone is Australia/Brisbane" do
      # deliver since it's 2pm, but only if there hasn't been a delivery today already

      let(:timezone) { "Australia/Brisbane" }

      context "when the message has never been delivered" do
        it "is true" do
          expect(subject).to be true
        end
      end

      context "when the alert was updated today" do
        let(:created_at) { now - 1.hour }

        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the message was delivered 8 hours earlier" do
        let(:delivered_at) { eight_hours_earlier }

        it "is false" do
          expect(subject).to be false
        end
      end

      context "when the message was delivered 20 hours earlier" do
        let(:delivered_at) { twenty_hours_earlier }

        it "is true" do
          # deliver, since 20 hours earlier was yesterday
          expect(subject).to be true
        end
      end
    end
  end

  describe "#subjects" do
    subject { frequency.subjects }

    let(:other_alert) { alert.id + 1 }

    before do
      fixtures.insert(:alert_history,
        # excluded (because it's history for another alert):
        { alert_id: other_alert, start_timestamp: 1_553_200_000, end_timestamp: 1_553_210_000, event: :entry, subject_id: 1 },
        { alert_id: other_alert, start_timestamp: 1_553_210_000, end_timestamp: 1_553_220_000, event: :entry, subject_id: 2 },
        { alert_id: other_alert, start_timestamp: 1_553_220_000, end_timestamp: 1_553_230_000, event: :exit, subject_id: 3 },
        # excluded (because it's not recent (~24h) history):
        { alert_id: alert.id, start_timestamp: 1_553_270_400, end_timestamp: 1_553_270_500, event: :exit, subject_id: 4 },
        { alert_id: alert.id, start_timestamp: 1_553_270_500, end_timestamp: 1_553_270_600, event: :entry, subject_id: 5 },
        { alert_id: alert.id, start_timestamp: 1_553_299_199, end_timestamp: 1_553_299_200, event: :entry, subject_id: 6 },
        # included (single events)
        { alert_id: alert.id, start_timestamp: 1_553_299_200, end_timestamp: 1_553_299_201, event: :entry, subject_id: 7 },
        { alert_id: alert.id, start_timestamp: 1_553_371_200, end_timestamp: 1_553_371_300, event: :entry, subject_id: 10 },
        { alert_id: alert.id, start_timestamp: 1_553_371_300, end_timestamp: 1_553_371_400, event: :exit, subject_id: 20 },
        # included (two events):
        { alert_id: alert.id, start_timestamp: 1_553_371_400, end_timestamp: 1_553_371_500, event: :entry, subject_id: 30 },
        { alert_id: alert.id, start_timestamp: 1_553_371_500, end_timestamp: 1_553_371_600, event: :exit, subject_id: 30 },
        { alert_id: alert.id, start_timestamp: 1_553_371_600, end_timestamp: 1_553_371_700, event: :exit, subject_id: 40 },
        { alert_id: alert.id, start_timestamp: 1_553_371_700, end_timestamp: 1_553_371_800, event: :entry, subject_id: 40 },
        # included (three events):
        { alert_id: alert.id, start_timestamp: 1_553_371_800, end_timestamp: 1_553_371_900, event: :entry, subject_id: 50 },
        { alert_id: alert.id, start_timestamp: 1_553_371_900, end_timestamp: 1_553_372_000, event: :exit, subject_id: 50 },
        { alert_id: alert.id, start_timestamp: 1_553_372_000, end_timestamp: 1_553_372_100, event: :entry, subject_id: 50 },
        { alert_id: alert.id, start_timestamp: 1_553_372_100, end_timestamp: 1_553_372_200, event: :exit, subject_id: 60 },
        { alert_id: alert.id, start_timestamp: 1_553_372_200, end_timestamp: 1_553_372_300, event: :entry, subject_id: 60 },
        { alert_id: alert.id, start_timestamp: 1_553_372_300, end_timestamp: 1_553_372_400, event: :exit, subject_id: 60 },
        # included (four events):
        { alert_id: alert.id, start_timestamp: 1_553_372_400, end_timestamp: 1_553_372_500, event: :entry, subject_id: 70 },
        { alert_id: alert.id, start_timestamp: 1_553_372_500, end_timestamp: 1_553_372_600, event: :exit, subject_id: 70 },
        { alert_id: alert.id, start_timestamp: 1_553_372_600, end_timestamp: 1_553_372_700, event: :entry, subject_id: 70 },
        { alert_id: alert.id, start_timestamp: 1_553_372_700, end_timestamp: 1_553_372_800, event: :exit, subject_id: 70 },
        { alert_id: alert.id, start_timestamp: 1_553_372_800, end_timestamp: 1_553_372_900, event: :exit, subject_id: 80 },
        { alert_id: alert.id, start_timestamp: 1_553_372_900, end_timestamp: 1_553_373_000, event: :entry, subject_id: 80 },
        { alert_id: alert.id, start_timestamp: 1_553_373_000, end_timestamp: 1_553_373_100, event: :exit, subject_id: 80 },
        { alert_id: alert.id, start_timestamp: 1_553_373_100, end_timestamp: 1_553_373_200, event: :entry, subject_id: 80 },)
    end

    # it's currently 2019-03-24T04:00:00Z (1_553_400_000) in UTC, so the previous calendar day is
    # 2019-03-23T00:00:00Z (1_553_299_200) inclusive to 2019-03-24T00:00:00Z (1_553_385_600) exclusive

    it "is a list of subjects that entered on the previous calendar day" do
      expect(subject).to eq [7, 10, 30, 40, 50, 60, 70, 80]
    end
  end
end
