require 'rails_helper'

RSpec.describe FilterTree::ScoreConfig do
  let(:query_params) { {} }
  let(:lookback) { 30 * 24 * 60 * 60 * 1000 }

  before(:each) do
    seed_event(id: 23, name: 'My Event')
  end

  subject { described_class.new(db: db, timezone: 'UTC', **query_params.to_h) }

  describe 'validations' do
    before { subject.valid? }

    context 'when given a nil filter' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: 10,
              filter: nil
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(["Type can't be blank"])
      end
    end

    context 'when given an invalid filter' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: 10,
              filter: {
                type: 'event',
                event: 1
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(['Event not found: 1'])
      end
    end

    context 'when too many events are weighted' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: Array.new(31) do
            {
              weight: 10,
              filter: {
                type: 'event',
                event: 23
              }
            }
          end
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(
          [
            'Too many weighted events (max is 30)',
            'Event weights contain duplicate filters'
          ]
        )
      end
    end

    context 'when an event weight exceeds the maximum weight' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: 100,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(['Maximum event weight is 10'])
      end
    end

    context 'when an event weight exceeds the minimum weight' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: 0,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(['Minimum event weight is 1'])
      end
    end

    context 'when a weight is nil' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: nil,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(['Minimum event weight is 1'])
      end
    end

    context 'when extraneous top-level keys are included' do
      let(:query_params) do
        {
          lookback: lookback,
          wu: 'tang',
          eventWeights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(
          ["Configuration contains top-level keys other than 'eventWeights', 'lookback', 'relativeTo', 'dateRange', 'censorAt', 'rescale'"]
        )
      end
    end

    context 'when extraneous event weight keys are included' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              wu: 'tang',
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(
          ['Event weights contain keys other than "filter" and "weight"']
        )
      end
    end

    context 'when duplicate filters are included' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            },
            {
              weight: 2,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      it 'returns a descriptive message' do
        expect(subject.errors.full_messages).to eq(
          ['Event weights contain duplicate filters']
        )
      end
    end

    context 'when date range is invalid' do
      let(:query_params) do
        {
          dateRange: date_range,
          eventWeights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      context 'when date_range is omitted' do
        let(:date_range) { nil }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['A date range or lookback is required'])
        end
      end

      context 'when date_range is present but the wrong type' do
        let(:date_range) { 23 }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Date range must be a JSON object'])
        end
      end
    end

    context 'when censor_at is invalid' do
      let(:query_params) do
        {
          lookback: 604_800_000,
          event_weights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ],
          censor_at: censor_at
        }
      end

      context 'when censor_at is a string' do
        let(:censor_at) { 'foo' }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Censor at is not a number'])
        end
      end

      context 'when censor_at is a float' do
        let(:censor_at) { 1.3 }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Censor at must be an integer'])
        end
      end

      context 'when censor_at is zero' do
        let(:censor_at) { 0 }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Censor at must be greater than 0'])
        end
      end
    end

    context 'when rescale is invalid' do
      let(:query_params) do
        {
          lookback: 604_800_000,
          event_weights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ],
          censor_at: censor_at,
          rescale: rescale
        }
      end

      let(:censor_at) { 213 }

      context 'when rescale is a string' do
        let(:rescale) { 'foo' }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Rescale must be a Boolean'])
        end
      end

      context 'when censor_at is nil' do
        let(:rescale) { true }
        let(:censor_at) { nil }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Censor at is required if rescaling'])
        end
      end
    end

    context 'when lookback is invalid' do
      let(:query_params) do
        {
          lookback: lookback,
          eventWeights: [
            {
              weight: 1,
              filter: {
                type: 'event',
                event: 23
              }
            }
          ]
        }
      end

      context 'when lookback is omitted' do
        let(:lookback) { nil }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['A date range or lookback is required'])
        end
      end

      context 'when lookback is present but the wrong type' do
        let(:lookback) do
          {
            type: 'preset',
            preset: 'last_30_days'
          }
        end

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Lookback is not a number'])
        end
      end

      context 'when lookback is a float' do
        let(:lookback) { 2_592_000_000.1 }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(['Lookback must be an integer'])
        end
      end

      context 'when lookback exceeds the maximum' do
        let(:lookback) { 30 * 24 * 60 * 60 * 1000 + 1 }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(
            ['Lookback must be less than or equal to 2592000000']
          )
        end
      end

      context 'when lookback exceeds the minimum supported lookback' do
        let(:lookback) { 1 * 24 * 60 * 60 * 1000 - 1 }

        it 'includes a descriptive message' do
          expect(subject.errors.full_messages).to eq(
            ['Lookback must be greater than or equal to 86400000']
          )
        end
      end
    end
  end

  describe '#to_h' do
    let(:event_id) { 42 }
    let(:event_name) { 'foo' }

    subject do
      described_class.new(
        db: db,
        timezone: 'UTC',
        lookback: 7,
        eventWeights: [
          {
            weight: 10,
            filter: {
              type: 'event',
              negate: false,
              event: event
            }
          }
        ]
      )
    end

    before { seed_event(id: event_id, name: event_name) }

    context 'when event filters reference particles by ID' do
      let(:event) { event_id }

      it 'translates them to names' do
        expect(subject.to_h.deep_symbolize_keys).to eq(
          lookback: 7,
          event_weights: [
            {
              weight: 10,
              filter: {
                type: 'event',
                negate: false,
                event: event_name
              }
            }
          ]
        )
      end
    end

    context 'when event filters reference particles by name' do
      let(:event) { event_name }

      it 'preserves the particle name' do
        expect(subject.to_h.deep_symbolize_keys).to eq(
          lookback: 7,
          event_weights: [
            {
              weight: 10,
              filter: {
                type: 'event',
                negate: false,
                event: event_name
              }
            }
          ]
        )
      end
    end
  end
end
