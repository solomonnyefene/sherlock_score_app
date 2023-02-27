require "active_support/concern"

module AsynchronouslyUpdatable
  extend ActiveSupport::Concern

  ASYNC_STATUSES = %w[enqueued in_progress completed cancelled errored].freeze

  included do
    validates :status, inclusion: {
               in: ASYNC_STATUSES,
               message: "must be one of #{ASYNC_STATUSES.map(&:inspect).join(", ")}",
             }
    validates :status_changed_at, presence: true

    scope :enqueued, -> { where(status: :enqueued) }
    scope :in_progress, -> { where(status: :in_progress) }
    scope :completed, -> { where(status: :completed) }
    scope :cancelled, -> { where(status: :cancelled) }
    scope :errored, -> { where(status: :errored) }
  end

  def enqueued?
    status.to_sym == :enqueued
  end

  def in_progress?
    status.to_sym == :in_progress
  end

  def completed?
    status.to_sym == :completed
  end

  def cancelled?
    status.to_sym == :cancelled
  end

  def errored?
    status.to_sym == :errored
  end

  def enqueue
    update(status: :enqueued, status_changed_at: Time.current)
  end

  def start
    update(status: :in_progress, status_message: "", status_changed_at: Time.current)
  end

  def complete
    update(status: :completed, status_message: "", status_changed_at: Time.current)
  end

  def cancel(reason: "")
    update(status: :cancelled, status_message: reason, status_changed_at: Time.current)
  end

  def error(message: "")
    update(status: :errored, status_message: message, status_changed_at: Time.current)
  end

  def transaction(&_block)
    raise ArgumentError, "No block was given" unless block_given?

    begin
      start
      yield
      complete
    rescue => e
      error(message: e.message)
      raise
    end
  end
end
