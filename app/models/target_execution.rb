class TargetExecution
  def self.ACTION_REQUIRED
    "action_required"
  end

  def self.SCHEDULED
    "scheduled"
  end

  def self.SUCCEEDED
    "succeeded"
  end

  def self.FAILED
    "failed"
  end

  def self.DELETED
    "deleted"
  end

  def self.STATUSES
    [
      self.ACTION_REQUIRED,
      self.SCHEDULED,
      self.SUCCEEDED,
      self.FAILED,
      self.DELETED
    ]
  end

  attr_accessor(
    :created_at,
    :updated_at,
    :refreshed_at,
    :alert_id,
    :target_id,
    :parent_subject_id,
    :subject_id,
    :scope,
    :status,
    :attempts,
    :detail,
    :requests,
    :responses
  )

  private

    def initialize(execution)
      execution.map { |k, v| self.send("#{k}=", v) }
      self.detail = JSON.parse(self.detail.presence || "{}")
    end
end
