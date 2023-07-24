
namespace :wyndy do 
task update_groups: [:environment] do
    require 'csv'
    results = CSV.parse(File.read("public/wyndy_users.csv"))
    puts results.length
    prod = Product.find(1559)

    prod.query do |query|
        
     results.each_with_index do |rr, ind|
        next if ind == 0
        
        result = query.misc.find_group_id_by_trait(scope: 'user', trait: "tracking id", value: rr[1].downcase)
        
        
    
        query.misc.update_trait_value(scope: "user", trait_name: "group id", value: rr[0], id: result ) if result.present?
    end
end
end

task update_tracking_ids: [:environment] do
    require 'csv'
    results = CSV.parse(File.read("public/wyndy_users.csv"))
    puts results.length
    prod = Product.find(1559)

    prod.query do |query|
        
     results.each_with_index do |rr, ind|
        next if ind == 0
        
        result = query.misc.find_group_id_by_trait(scope: 'user', trait: "tracking id", value: rr[1].downcase)
        
        
    
        query.misc.update_trait_value(scope: "user", trait_name: "group id", value: rr[0], id: result ) if result.present?
    end
end
end


task update_group_names: [:environment] do
    require 'csv'
    results = CSV.parse(File.read("public/wyndy_group_names.csv"))
    puts results.length
    prod = Product.find(1559)

    prod.query do |query|
        
     results.each_with_index do |rr, ind|
        next if ind == 0
        result = query.misc.find_group_id_by_trait(scope: 'group', trait: "tracking_id", value: rr[0])
        puts "THIS IS RESULT "
        puts result.inspect
        query.misc.update_trait_value(scope: "group", trait_name: "name", value: rr[1], id: result ) if result.present?
    end
end
end
end