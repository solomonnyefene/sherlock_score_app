class MonitoredSegmentResultWorker
  include Sidekiq::Worker

  sidekiq_options queue: 'sherlocks'

  def perform(*args)
    puts "#{self.class.name}: I'm performing my job with arguments: #{args.inspect}"
  end
end
