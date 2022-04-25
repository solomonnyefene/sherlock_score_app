# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema.define(version: 0) do

  create_table "account_limits", charset: "latin1", force: :cascade do |t|
    t.bigint "account_id", null: false
    t.integer "mtu"
    t.integer "seats"
    t.integer "actions"
    t.integer "segments"
    t.integer "scores"
    t.boolean "premium_actions", default: false
    t.boolean "stories", default: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.boolean "premium_connections"
    t.index ["account_id"], name: "index_account_limits_on_account_id"
  end

  create_table "accounts", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "monthly_active_users_allowed", default: 10000, null: false
    t.integer "scoring_profiles_allowed", default: 3, null: false
    t.integer "seats_allowed", default: 20, null: false
    t.integer "custom_segments_allowed", default: 10, null: false
    t.boolean "integrated_segment"
    t.boolean "received_data", default: false, null: false
    t.datetime "received_data_at"
  end

  create_table "accounts_users", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "account_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "role", default: 0
    t.index ["account_id"], name: "index_accounts_users_on_account_id"
    t.index ["user_id"], name: "index_accounts_users_on_user_id"
  end

  create_table "accounts_users_user_permissions", id: false, charset: "latin1", force: :cascade do |t|
    t.string "role"
    t.integer "user_permission_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "action_histories", charset: "latin1", force: :cascade do |t|
    t.bigint "alert_id", null: false
    t.json "subject_ids"
    t.json "payload"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["alert_id"], name: "index_action_histories_on_alert_id"
  end

  create_table "activation_blocks", charset: "latin1", force: :cascade do |t|
    t.json "content"
    t.bigint "activation_id", null: false
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["activation_id"], name: "index_activation_blocks_on_activation_id"
  end

  create_table "activation_steps", charset: "latin1", force: :cascade do |t|
    t.json "filter"
    t.bigint "activation_id", null: false
    t.json "description"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.datetime "active_at"
    t.index ["activation_id"], name: "index_activation_steps_on_activation_id"
  end

  create_table "activations", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "score_id"
    t.string "scope", null: false
    t.json "steps"
    t.json "intro"
    t.index ["score_id", "scope"], name: "index_activations_on_score_id_and_scope", unique: true
    t.index ["score_id"], name: "index_activations_on_score_id"
  end

  create_table "alerts", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "product_id", null: false
    t.bigint "score_id"
    t.bigint "segment_id"
    t.bigint "connection_authorization_id"
    t.bigint "activation_id"
    t.string "name", null: false
    t.boolean "live", default: false, null: false
    t.column "filter_type", "enum('segment','custom','score','activation_rate','new_user','new_account')", null: false
    t.column "channel", "enum('slack')", null: false
    t.column "frequency", "enum('realtime','daily')", null: false
    t.column "scope", "enum('user','account')", null: false
    t.json "activation_filter"
    t.json "score_filter"
    t.json "custom_filter"
    t.column "new_user_action", "enum('signed_up','joined_account')"
    t.string "slack_channel_id"
    t.json "display_traits"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.datetime "refreshed_at"
    t.datetime "delivered_at"
    t.string "intercom_tag_ids"
    t.index ["activation_id"], name: "index_alerts_on_activation_id"
    t.index ["connection_authorization_id"], name: "index_alerts_on_connection_authorization_id"
    t.index ["live", "frequency"], name: "index_alerts_on_live_and_frequency"
    t.index ["product_id"], name: "index_alerts_on_product_id"
    t.index ["score_id"], name: "index_alerts_on_score_id"
    t.index ["segment_id"], name: "index_alerts_on_segment_id"
  end

  create_table "api_logs", charset: "utf8mb4", collation: "utf8mb4_bin", force: :cascade do |t|
    t.string "channel"
    t.text "payload"
    t.integer "score_id"
    t.integer "account_id"
    t.string "direction"
    t.text "response_code"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.text "response"
  end

  add_foreign_key "account_limits", "accounts"
  add_foreign_key "action_histories", "alerts"
  add_foreign_key "activation_blocks", "activations"
  add_foreign_key "activation_steps", "activations"
end
