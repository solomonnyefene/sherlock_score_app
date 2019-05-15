const BASE_TRAITS = [
  'score',
  'activation_rate',
  'segments',
  'adoption_rate_recent',
  'adoption_rate_overall',
  'first_seen',
  'last_seen',
];

export const DISPLAY_TRAITS = {
  user: [
    ...BASE_TRAITS,
    'email',
    'group_name',
  ],
  group: [
    ...BASE_TRAITS,
    'total_users',
    'active_users',
    'active_user_percentage',
  ],
};

export const DEFAULT_USER_TRAITS = [
  'score',
  'email',
  'group_name',
];

export const DEFAULT_GROUP_TRAITS = [
  'score',
  'active_users',
  'total_users',
];

export const LABEL_TRIGGER_TYPES = {
  segment: "Entering a segment",
  custom: "Custom alert",
  score: "Score changes",
  activation_rate: "Activation changes",
  new_user: "New users",
};
