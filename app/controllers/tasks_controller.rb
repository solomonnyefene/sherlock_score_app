class TasksController < ApplicationController
  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  http_basic_authenticate_with name: ENV.fetch("TASKS_AUTH_KEY", SecureRandom.hex),
                               password: ""

  before_action :validate_create_params, only: [:create]
  INLINE_TASK = [].freeze
  def show
    if INLINE_TASK.include?(params[:id])
      Thread.new do 
        jobs[params[:id]]&.new.perform
      end
    else
      jobs[params[:id]]&.perform_async
    end
    
    head :accepted
  end

  def create
    jobs[params[:job_id]]&.perform_async(params[:product_ids])
    head :accepted
  end

  private

  def jobs
    {
      "group-traits" => Tracking::GroupTraitsWorker,
      "hubspot-traits" => RefreshAllHubspotTraitsWorker,
      "select-hubspot-traits" => RefreshSelectHubspotTraitsWorker,
      "intercom-traits" => RefreshAllIntercomTraitsWorker,
      "select-intercom-traits" => RefreshSelectIntercomTraitsWorker,
      "pipedrive-traits" => RefreshAllPipedriveTraitsWorker,
      "select-pipedrive-traits" => RefreshSelectPipedriveTraitsWorker,
      "copper-traits" => RefreshAllCopperTraitsWorker,
      "select-copper-traits" => RefreshSelectCopperTraitsWorker,
      "received-data" => Tracking::ReceivedDataWorker,
      "refresh-alerts" => RefreshAllAlertsWorker,
      "refresh-select-alerts" => RefreshSelectAlertsWorker,
      "refresh-connections" => RefreshAllConnectionsWorker,
      "refresh-select-connections" => RefreshSelectConnectionsWorker,
      "refresh-scores" => RefreshAllScoresWorker,
      "refresh-select-scores" => RefreshSelectScoresWorker,
      "refresh-user-groups" => RefreshAllUserGroupsWorker,
      "refresh-home-scores" => RefreshHomeAllScoresWorker,
      "refresh-select-user-groups" => RefreshSelectUserGroupsWorker,
      "delete-groups" => DeleteAllGroupsWorker,
      "trial-expired" => Tracking::TrialExpiredWorker,
      "failed-alerts" => ScoreProfileRefreshFailureAlertWorker,
      "delete-expired-databases" => ProductDatabaseDeletionWorker,
      "update-group-first-users" => UpdateFirstSignedUpUserWorker,
      "delete-stale-feeds" => AllStaleHomeFeedDeletionWorker,
    }
  end

  def validate_create_params
    params.require([:job_id, :product_ids])
  end
end
