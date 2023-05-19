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

ActiveRecord::Schema.define(version: 2023_04_25_161036) do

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
    t.integer "owner_id"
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

  create_table "audits", charset: "latin1", force: :cascade do |t|
    t.integer "auditable_id"
    t.string "auditable_type"
    t.integer "associated_id"
    t.string "associated_type"
    t.integer "user_id"
    t.string "user_type"
    t.string "username"
    t.string "action"
    t.text "audited_changes"
    t.integer "version", default: 0
    t.string "comment"
    t.string "remote_address"
    t.string "request_uuid"
    t.datetime "created_at"
    t.index ["associated_type", "associated_id"], name: "associated_index"
    t.index ["auditable_type", "auditable_id", "version"], name: "auditable_index"
    t.index ["created_at"], name: "index_audits_on_created_at"
    t.index ["request_uuid"], name: "index_audits_on_request_uuid"
    t.index ["user_id", "user_type"], name: "user_index"
  end

  create_table "connection_authorizations", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.integer "product_id", null: false
    t.json "credentials"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "integration", null: false
    t.string "user_id", null: false
    t.json "metadata"
  end

  create_table "connection_histories", charset: "latin1", force: :cascade do |t|
    t.integer "connection_id"
    t.integer "successful_contacts"
    t.integer "successful_accounts"
    t.integer "failed_contacts"
    t.integer "failed_accounts"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "connections", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.integer "score_id", null: false
    t.integer "connection_authorization_id", null: false
    t.integer "custom_segment_id"
    t.json "config"
    t.boolean "active", default: true, null: false
    t.integer "default_segment"
    t.integer "product_id"
    t.string "integration", null: false
  end

  create_table "default_scores", charset: "latin1", force: :cascade do |t|
    t.bigint "score_id"
    t.bigint "user_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["score_id"], name: "index_default_scores_on_score_id"
    t.index ["user_id"], name: "index_default_scores_on_user_id"
  end

  create_table "email_signatures", charset: "latin1", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.json "content"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["user_id"], name: "index_email_signatures_on_user_id"
  end

  create_table "oauth_access_grants", charset: "latin1", force: :cascade do |t|
    t.bigint "resource_owner_id", null: false
    t.bigint "application_id", null: false
    t.string "token", null: false
    t.integer "expires_in", null: false
    t.text "redirect_uri", null: false
    t.datetime "created_at", null: false
    t.datetime "revoked_at"
    t.string "scopes"
    t.index ["application_id"], name: "index_oauth_access_grants_on_application_id"
    t.index ["resource_owner_id"], name: "index_oauth_access_grants_on_resource_owner_id"
    t.index ["token"], name: "index_oauth_access_grants_on_token", unique: true
  end

  create_table "oauth_access_tokens", charset: "latin1", force: :cascade do |t|
    t.bigint "resource_owner_id"
    t.bigint "application_id", null: false
    t.string "token", null: false
    t.string "refresh_token"
    t.integer "expires_in"
    t.datetime "revoked_at"
    t.datetime "created_at", null: false
    t.string "scopes"
    t.string "previous_refresh_token", default: "", null: false
    t.index ["application_id"], name: "index_oauth_access_tokens_on_application_id"
    t.index ["refresh_token"], name: "index_oauth_access_tokens_on_refresh_token", unique: true
    t.index ["resource_owner_id"], name: "index_oauth_access_tokens_on_resource_owner_id"
    t.index ["token"], name: "index_oauth_access_tokens_on_token", unique: true
  end

  create_table "oauth_applications", charset: "latin1", force: :cascade do |t|
    t.string "name", null: false
    t.string "uid", null: false
    t.string "secret", null: false
    t.text "redirect_uri"
    t.string "scopes", default: "", null: false
    t.boolean "confidential", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["uid"], name: "index_oauth_applications_on_uid", unique: true
  end

  create_table "plan_licenses", charset: "latin1", force: :cascade do |t|
    t.bigint "pricing_plan_id", null: false
    t.integer "threshold"
    t.string "name"
    t.string "stripe_plan_id"
    t.string "unit_price_in_cents"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["pricing_plan_id"], name: "index_plan_licenses_on_pricing_plan_id"
  end

  create_table "plan_limits", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.integer "name", default: 0, null: false
    t.integer "value"
    t.bigint "plan_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["plan_id"], name: "index_plan_limits_on_plan_id"
  end

  create_table "plans", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.string "name"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.datetime "live_at"
    t.text "description"
  end

  create_table "pricing_plans", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "plan_id"
    t.integer "amount_in_cents"
    t.string "interval"
    t.string "stripe_plan_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["plan_id"], name: "index_pricing_plans_on_plan_id"
  end

  create_table "products", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "account_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "reporting_database"
    t.string "km_key"
    t.string "timezone", default: "UTC", null: false
    t.string "name"
    t.string "account_id_mapping"
    t.string "account_display_name_mapping"
    t.string "owner_name_trait", default: "owner_name"
    t.string "owner_email_trait", default: "owner_email"
    t.boolean "set_owner_manually", default: false
    t.boolean "apply_account_owner", default: false
    t.string "prev_owner_name_trait"
    t.string "prev_owner_email_trait"
    t.index ["account_id"], name: "index_products_on_account_id"
  end

  create_table "refreshes", charset: "latin1", force: :cascade do |t|
    t.integer "score_id"
    t.integer "duration"
    t.string "status", default: "enqueued"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "roles", charset: "latin1", force: :cascade do |t|
    t.string "name"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "roles_user_permissions", charset: "latin1", force: :cascade do |t|
    t.string "role"
    t.integer "user_permission_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.integer "user_role_id"
  end

  create_table "score_user_permissions", charset: "latin1", force: :cascade do |t|
    t.integer "score_id"
    t.integer "user_id"
    t.boolean "no_access", default: false
    t.boolean "view_profile", default: false
    t.boolean "view_edit_profile", default: true
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "scores", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "product_id", null: false
    t.json "config"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "name"
    t.integer "lookback", null: false
    t.json "filter"
    t.string "status", default: "completed", null: false
    t.text "status_message"
    t.datetime "status_changed_at", default: -> { "CURRENT_TIMESTAMP" }, null: false
    t.datetime "last_refreshed_at"
    t.index ["product_id"], name: "index_scores_on_product_id"
  end

  create_table "segments", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "product_id"
    t.integer "created_by_user_id"
    t.string "name"
    t.json "filter_definition"
    t.integer "default_segment_id"
    t.integer "score_id", null: false
    t.string "scope", default: "user", null: false
    t.boolean "default", default: false, null: false
    t.string "status", default: "completed", null: false
    t.text "status_message"
    t.datetime "status_changed_at", default: -> { "CURRENT_TIMESTAMP" }, null: false
    t.datetime "created_at", default: -> { "CURRENT_TIMESTAMP" }, null: false
    t.datetime "refreshed_at"
    t.integer "order_number", default: 0
    t.index ["product_id"], name: "index_segments_on_product_id"
  end

  create_table "subscription_items", charset: "latin1", force: :cascade do |t|
    t.string "stripe_id"
    t.string "stripe_plan_id"
    t.bigint "subscription_id", null: false
    t.bigint "pricing_plan_id"
    t.bigint "plan_license_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["plan_license_id"], name: "index_subscription_items_on_plan_license_id"
    t.index ["pricing_plan_id"], name: "index_subscription_items_on_pricing_plan_id"
    t.index ["subscription_id"], name: "index_subscription_items_on_subscription_id"
  end

  create_table "subscriptions", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.bigint "account_id", null: false
    t.string "status", null: false
    t.datetime "trial_end"
    t.string "last_four"
    t.string "stripe_card_id"
    t.string "stripe_customer_id"
    t.string "stripe_subscription_id"
    t.string "stripe_subscription_item_id"
    t.string "stripe_plan_id"
    t.bigint "pricing_plan_id"
    t.datetime "cancelled_on"
    t.index ["account_id"], name: "index_subscriptions_on_account_id"
    t.index ["pricing_plan_id"], name: "index_subscriptions_on_pricing_plan_id"
  end

  create_table "targets", charset: "latin1", force: :cascade do |t|
    t.string "name", null: false
    t.json "detail"
    t.bigint "alert_id", null: false
    t.bigint "connection_authorization_id"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
    t.index ["alert_id"], name: "index_targets_on_alert_id"
    t.index ["connection_authorization_id"], name: "index_targets_on_connection_authorization_id"
  end

  create_table "user_permissions", charset: "latin1", force: :cascade do |t|
    t.string "subject_class"
    t.string "action"
    t.datetime "created_at", precision: 6, null: false
    t.datetime "updated_at", precision: 6, null: false
  end

  create_table "users", charset: "utf8mb4", collation: "utf8mb4_unicode_ci", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.integer "sign_in_count", default: 0, null: false
    t.datetime "current_sign_in_at"
    t.datetime "last_sign_in_at"
    t.string "current_sign_in_ip"
    t.string "last_sign_in_ip"
    t.string "confirmation_token"
    t.datetime "confirmed_at"
    t.datetime "confirmation_sent_at"
    t.string "unconfirmed_email"
    t.integer "failed_attempts", default: 0, null: false
    t.string "unlock_token"
    t.datetime "locked_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "name"
    t.string "company"
    t.string "role"
    t.string "invitation_token"
    t.datetime "invitation_created_at"
    t.datetime "invitation_sent_at"
    t.datetime "invitation_accepted_at"
    t.integer "invitation_limit"
    t.string "invited_by_type"
    t.bigint "invited_by_id"
    t.integer "invitations_count", default: 0
    t.boolean "admin", default: false, null: false
    t.integer "owner_id"
    t.index ["confirmation_token"], name: "index_users_on_confirmation_token", unique: true
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["invitation_token"], name: "index_users_on_invitation_token", unique: true
    t.index ["invitations_count"], name: "index_users_on_invitations_count"
    t.index ["invited_by_id"], name: "index_users_on_invited_by_id"
    t.index ["invited_by_type", "invited_by_id"], name: "index_users_on_invited_by_type_and_invited_by_id"
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
    t.index ["unlock_token"], name: "index_users_on_unlock_token", unique: true
  end

  add_foreign_key "account_limits", "accounts"
  add_foreign_key "action_histories", "alerts"
  add_foreign_key "activation_blocks", "activations"
  add_foreign_key "activation_steps", "activations"
  add_foreign_key "email_signatures", "users"
  add_foreign_key "oauth_access_grants", "oauth_applications", column: "application_id"
  add_foreign_key "oauth_access_grants", "users", column: "resource_owner_id"
  add_foreign_key "oauth_access_tokens", "oauth_applications", column: "application_id"
  add_foreign_key "oauth_access_tokens", "users", column: "resource_owner_id"
  add_foreign_key "plan_licenses", "pricing_plans"
  add_foreign_key "pricing_plans", "plans"
  add_foreign_key "subscription_items", "plan_licenses"
  add_foreign_key "subscription_items", "pricing_plans"
  add_foreign_key "subscription_items", "subscriptions"
  add_foreign_key "subscriptions", "pricing_plans"
  add_foreign_key "targets", "alerts"
  add_foreign_key "targets", "connection_authorizations"
end
