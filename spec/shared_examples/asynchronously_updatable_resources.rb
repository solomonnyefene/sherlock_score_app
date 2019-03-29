RSpec.shared_examples_for :asynchronously_updatable_resources do
  let(:status) { nil }
  let(:status_message) { nil }
  let(:now) { '2018-01-15T01:00:00Z' }

  before { Timecop.freeze(now) }

  subject do
    described_class.new(
      status: status,
      status_message: status_message,
      status_changed_at: 10.days.ago
    )
  end

  after { Timecop.return }

  context 'validations' do
    it { expect(subject).to validate_inclusion_of(:status).in_array(described_class::ASYNC_STATUSES).with_message('must be one of "enqueued", "in_progress", "completed", "cancelled", "errored"') }
    it { expect(subject).to validate_presence_of(:status_changed_at) }
  end

  context 'scope' do
    let(:factory_name) { described_class.name.demodulize.underscore.to_sym }

    let!(:enqueued) { create(factory_name, status: :enqueued) }
    let!(:in_progress) { create(factory_name, status: :in_progress) }
    let!(:completed) { create(factory_name, status: :completed) }
    let!(:cancelled) { create(factory_name, status: :cancelled) }
    let!(:errored) { create(factory_name, status: :errored) }

    describe '.enqueued' do
      it 'returns all records of the specified status' do
        expect(described_class.enqueued).to include(enqueued)
        expect(described_class.enqueued.count).to eq 1
      end
    end

    describe '.in_progress' do
      it 'returns all records of the specified status' do
        expect(described_class.in_progress).to include(in_progress)
        expect(described_class.in_progress.count).to eq 1
      end
    end

    describe '.completed' do
      it 'returns all records of the specified status' do
        expect(described_class.completed).to include(completed)
        expect(described_class.completed.count).to eq 1
      end
    end

    describe '.cancelled' do
      it 'returns all records of the specified status' do
        expect(described_class.cancelled).to include(cancelled)
        expect(described_class.cancelled.count).to eq 1
      end
    end

    describe '.errored' do
      it 'returns all records of the specified status' do
        expect(described_class.errored).to include(errored)
        expect(described_class.errored.count).to eq 1
      end
    end
  end

  context 'predicates' do
    describe '#enqueued?' do
      context 'when enqueued' do
        let(:status) { :enqueued }

        it 'is true' do
          expect(subject.enqueued?).to eq true
        end
      end

      context 'when in progress' do
        let(:status) { :in_progress }

        it 'is false' do
          expect(subject.enqueued?).to eq false
        end
      end

      context 'when completed' do
        let(:status) { :completed }

        it 'is false' do
          expect(subject.enqueued?).to eq false
        end
      end

      context 'when cancelled' do
        let(:status) { :cancelled }

        it 'is false' do
          expect(subject.enqueued?).to eq false
        end
      end

      context 'when errored' do
        let(:status) { :errored }

        it 'is false' do
          expect(subject.enqueued?).to eq false
        end
      end
    end

    describe '#in_progress?' do
      context 'when enqueued' do
        let(:status) { :enqueued }

        it 'is false' do
          expect(subject.in_progress?).to eq false
        end
      end

      context 'when in progress' do
        let(:status) { :in_progress }

        it 'is true' do
          expect(subject.in_progress?).to eq true
        end
      end

      context 'when completed' do
        let(:status) { :completed }

        it 'is false' do
          expect(subject.in_progress?).to eq false
        end
      end

      context 'when cancelled' do
        let(:status) { :cancelled }

        it 'is false' do
          expect(subject.in_progress?).to eq false
        end
      end

      context 'when errored' do
        let(:status) { :errored }

        it 'is false' do
          expect(subject.in_progress?).to eq false
        end
      end
    end

    describe '#completed?' do
      context 'when enqueued' do
        let(:status) { :enqueued }

        it 'is false' do
          expect(subject.completed?).to eq false
        end
      end

      context 'when in progress' do
        let(:status) { :in_progress }

        it 'is false' do
          expect(subject.completed?).to eq false
        end
      end

      context 'when completed' do
        let(:status) { :completed }

        it 'is true' do
          expect(subject.completed?).to eq true
        end
      end

      context 'when cancelled' do
        let(:status) { :cancelled }

        it 'is false' do
          expect(subject.completed?).to eq false
        end
      end

      context 'when errored' do
        let(:status) { :errored }

        it 'is false' do
          expect(subject.completed?).to eq false
        end
      end
    end

    describe '#cancelled?' do
      context 'when enqueued' do
        let(:status) { :enqueued }

        it 'is false' do
          expect(subject.cancelled?).to eq false
        end
      end

      context 'when in progress' do
        let(:status) { :in_progress }

        it 'is false' do
          expect(subject.cancelled?).to eq false
        end
      end

      context 'when completed' do
        let(:status) { :completed }

        it 'is false' do
          expect(subject.cancelled?).to eq false
        end
      end

      context 'when cancelled' do
        let(:status) { :cancelled }

        it 'is true' do
          expect(subject.cancelled?).to eq true
        end
      end

      context 'when errored' do
        let(:status) { :errored }

        it 'is false' do
          expect(subject.cancelled?).to eq false
        end
      end
    end

    describe '#errored?' do
      context 'when enqueued' do
        let(:status) { :enqueued }

        it 'is false' do
          expect(subject.errored?).to eq false
        end
      end

      context 'when in progress' do
        let(:status) { :in_progress }

        it 'is false' do
          expect(subject.errored?).to eq false
        end
      end

      context 'when completed' do
        let(:status) { :completed }

        it 'is false' do
          expect(subject.errored?).to eq false
        end
      end

      context 'when cancelled' do
        let(:status) { :cancelled }

        it 'is false' do
          expect(subject.errored?).to eq false
        end
      end

      context 'when errored' do
        let(:status) { :errored }

        it 'is true' do
          expect(subject.errored?).to eq true
        end
      end
    end
  end

  describe '#enqueue' do
    let(:status) { 'completed' }

    it 'changes the status to enqueued' do
      expect { subject.enqueue }.to change { subject.enqueued? }.from(false).to(true)
    end

    it 'updates the "status changed at" time' do
      expect { subject.enqueue }.to change { subject.status_changed_at }.from(10.days.ago).to(Time.current)
    end
  end

  describe '#start' do
    let(:status) { 'enqueued' }

    it 'changes the status to in progress' do
      expect { subject.start }.to change { subject.in_progress? }.from(false).to(true)
    end

    it 'updates the "status changed at" time' do
      expect { subject.start }.to change { subject.status_changed_at }.from(10.days.ago).to(Time.current)
    end
  end

  describe '#complete' do
    let(:status) { 'in_progress' }

    it 'changes the status to completed' do
      expect { subject.complete }.to change { subject.completed? }.from(false).to(true)
    end

    it 'updates the "status changed at" time' do
      expect { subject.complete }.to change { subject.status_changed_at }.from(10.days.ago).to(Time.current)
    end
  end

  describe '#cancel' do
    let(:status) { 'in_progress' }

    it 'changes the status to cancelled' do
      expect { subject.cancel }.to change { subject.cancelled? }.from(false).to(true)
    end

    context 'with a reason' do
      let(:reason) { 'timed out' }

      it 'sets the status message' do
        subject.cancel(reason: reason)

        expect(subject.status_message).to eq reason
      end
    end
  end

  describe '#error' do
    let(:status) { 'in_progress' }

    it 'changes the status to errored' do
      expect { subject.error }.to change { subject.errored? }.from(false).to(true)
    end

    context 'with a message' do
      let(:message) { 'Argument error' }

      it 'sets the status message' do
        subject.error(message: message)

        expect(subject.status_message).to eq message
      end
    end
  end
end
