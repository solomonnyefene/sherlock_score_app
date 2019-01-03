require 'rails_helper'

RSpec.describe ReportingDB::ParticleQueries do
  describe '#group_trait_exists?' do
    subject { db.group_trait_exists?(trait_input) }

    context 'when the trait does not exist' do
      context 'when the input is a trait ID' do
        let(:trait_input) { 123 }

        it 'is false' do
          expect(subject).to be false
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { 'foo' }

        it 'is false' do
          expect(subject).to be false
        end
      end
    end

    context 'when the trait exists' do
      let!(:trait) { fixtures.group_trait('foo') }

      context 'when the input is a trait ID' do
        let(:trait_input) { trait.id }

        it 'is true' do
          expect(subject).to be true
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { trait.name }

        it 'is true' do
          expect(subject).to be true
        end
      end
    end
  end

  describe '#id_for_event' do
    subject { db.id_for_event(event_input) }

    context 'when the event does not exist' do
      context 'when the input is a event ID' do
        let(:event_input) { 123 }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the input is a event name' do
        let(:event_input) { 'foo' }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end
    end

    context 'when the event exists' do
      let!(:event) { fixtures.event('foo') }

      context 'when the input is a event ID' do
        let(:event_input) { event.id }

        it 'is the event ID' do
          expect(subject).to eq event.id
        end
      end

      context 'when the input is a event name' do
        let(:event_input) { event.name }

        it 'is the event ID' do
          expect(subject).to eq event.id
        end
      end
    end
  end

  describe '#id_for_user_trait' do
    subject { db.id_for_user_trait(trait_input) }

    context 'when the trait does not exist' do
      context 'when the input is a trait ID' do
        let(:trait_input) { 123 }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { 'foo' }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end
    end

    context 'when the trait exists' do
      let!(:trait) { fixtures.user_trait('foo') }

      context 'when the input is a trait ID' do
        let(:trait_input) { trait.id }

        it 'is the trait ID' do
          expect(subject).to eq trait.id
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { trait.name }

        it 'is the trait ID' do
          expect(subject).to eq trait.id
        end
      end
    end
  end

  describe '#id_for_group_trait' do
    subject { db.id_for_group_trait(trait_input) }

    context 'when the trait does not exist' do
      context 'when the input is a trait ID' do
        let(:trait_input) { 123 }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { 'foo' }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end
    end

    context 'when the trait exists' do
      let!(:trait) { fixtures.group_trait('foo') }

      context 'when the input is a trait ID' do
        let(:trait_input) { trait.id }

        it 'is the trait ID' do
          expect(subject).to eq trait.id
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { trait.name }

        it 'is the trait ID' do
          expect(subject).to eq trait.id
        end
      end
    end
  end

  describe '#name_for_event' do
    subject { db.name_for_event(event_input) }

    context 'when the event does not exist' do
      context 'when the input is a event ID' do
        let(:event_input) { 123 }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the input is a event name' do
        let(:event_input) { 'foo' }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end
    end

    context 'when the event exists' do
      let!(:event) { fixtures.event('foo') }

      context 'when the input is a event ID' do
        let(:event_input) { event.id }

        it 'is the event name' do
          expect(subject).to eq event.name
        end
      end

      context 'when the input is a event name' do
        let(:event_input) { event.name }

        it 'is the event name' do
          expect(subject).to eq event.name
        end
      end
    end
  end

  describe '#name_for_user_trait' do
    subject { db.name_for_user_trait(trait_input) }

    context 'when the trait does not exist' do
      context 'when the input is a trait ID' do
        let(:trait_input) { 123 }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { 'foo' }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end
    end

    context 'when the trait exists' do
      let!(:trait) { fixtures.user_trait('foo') }

      context 'when the input is a trait ID' do
        let(:trait_input) { trait.id }

        it 'is the trait name' do
          expect(subject).to eq trait.name
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { trait.name }

        it 'is the trait name' do
          expect(subject).to eq trait.name
        end
      end
    end
  end

  describe '#name_for_group_trait' do
    subject { db.name_for_group_trait(trait_input) }

    context 'when the trait does not exist' do
      context 'when the input is a trait ID' do
        let(:trait_input) { 123 }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { 'foo' }

        it 'is nil' do
          expect(subject).to be_nil
        end
      end
    end

    context 'when the trait exists' do
      let!(:trait) { fixtures.group_trait('foo') }

      context 'when the input is a trait ID' do
        let(:trait_input) { trait.id }

        it 'is the trait name' do
          expect(subject).to eq trait.name
        end
      end

      context 'when the input is a trait name' do
        let(:trait_input) { trait.name }

        it 'is the trait name' do
          expect(subject).to eq trait.name
        end
      end
    end
  end

  describe '#traits' do
    subject { db.traits.map(&:symbolize_keys) }

    context 'when there are no traits' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are traits' do
      before do
        fixtures.user_trait('foo', id = 1)
        fixtures.user_trait('bar', id = 2)
        fixtures.group_trait('abc', id = 1)
      end

      it 'is a list of traits' do
        expect(subject).to eq [
          {id: 1, name: 'foo', scope: 'user'},
          {id: 2, name: 'bar', scope: 'user'},
          {id: 1, name: 'abc', scope: 'group'},
        ]
      end
    end
  end

  describe '#has_group_traits?' do
    subject { db.has_group_traits? }

    context 'when there are no group traits' do
      it 'is false' do
        expect(subject).to be false
      end
    end

    context 'when there are user traits only' do
      before { fixtures.user_trait('foo') }

      it 'is false' do
        expect(subject).to be false
      end
    end

    context 'when there are group traits' do
      before { fixtures.group_trait('foo') }

      it 'is true' do
        expect(subject).to be true
      end
    end
  end

  describe '#events' do
    subject { db.events.map(&:symbolize_keys) }

    context 'when there are no events' do
      it 'is empty' do
        expect(subject).to be_empty
      end
    end

    context 'when there are events' do
      before do
        fixtures.event(:page_view, id = 1)
        fixtures.event(:signed_up, id = 2)
      end

      it 'is a list of events' do
        expect(subject).to eq [
          {id: 1, name: 'page_view'},
          {id: 2, name: 'signed_up'}
        ]
      end
    end
  end
end
