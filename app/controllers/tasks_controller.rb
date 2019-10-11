class TasksController < ApplicationController
  http_basic_authenticate_with name: ENV.fetch('TASKS_AUTH_KEY', SecureRandom.hex),
                               password: ''

  def show
    jobs[params[:id]]&.perform_async
    head :accepted
  end

  private

  def jobs
    {
      'group-traits' => Tracking::GroupTraitsWorker,
      'hubspot-traits' => RefreshAllHubspotTraitsWorker,
      'intercom-traits' => RefreshAllIntercomTraitsWorker,
      'received-data' => Tracking::ReceivedDataWorker,
      'refresh-alerts' => RefreshAllAlertsWorker,
      'refresh-connections' => RefreshAllConnectionsWorker,
      'refresh-connections-high-frequency' => RefreshPacketConnectionsWorker,
      'refresh-scores' => RefreshAllScoresWorker,
      'refresh-user-groups' => RefreshAllUserGroupsWorker,
      'trial-expired' => Tracking::TrialExpiredWorker
    }
  end
end
