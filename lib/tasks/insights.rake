namespace :insights do
  desc 'Generate user insights'
  task :user, [:score_id, :user_id] => [:environment] do |task, args|
    score = Score.find(args.score_id)

    raise "score #{args.score_id} not found" unless score

    data_provider = Insights::User::DataProvider.new(score, args.user_id)
    insights_generator = Insights::User::Generator.new(data_provider)

    Query::Debugger.disable do
      data_provider.debug

      puts insights_generator.generate
    end
  end
end
