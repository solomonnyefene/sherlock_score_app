const BASE_TRAITS = [
  {
    value: 'score',
    label: 'Score'
  },
  {
    value: 'activation_rate',
    label: 'Activation',
  },
  {
    value: 'segments',
    label: 'Segments',
  },
  {
    value: 'adoption_rate_recent',
    label: 'Adoption rate (recent)',
  },
  {
    value: 'adoption_rate_overall',
    label: 'Adoption rate (overall)'
  },
  {
    value: 'first_seen',
    label: 'Tenure',
  },
  {
    value: 'last_seen',
    label: 'Last active',
  },
];

export const DISPLAY_TRAITS = {
  user: [
    ...BASE_TRAITS,
    {
      value: 'email',
      label: 'Email',
    },
    {
      value: 'group_name',
      label: 'Account name',
    },
  ],
  group: [
    ...BASE_TRAITS,
    {
      value: 'total_users',
      label: 'Total users',
    },
    {
      value: 'active_users',
      label: 'Active users',
    },
    {
      value: 'active_user_percentage',
      label: 'Active users (%)',
    },
  ],
};

export const DEFAULT_USER_TRAITS = [
  {
    value: 'score',
    label: 'Score'
  },
  {
    value: 'email',
    label: 'Email',
  },
  {
    value: 'group_name',
    label: 'Account name',
  },
];

export const DEFAULT_GROUP_TRAITS = [
  {
    value: 'score',
    label: 'Score'
  },
  {
    value: 'active_users',
    label: 'Active users',
  },
  {
    value: 'total_users',
    label: 'Total users',
  },
];

export const LABEL_TRIGGER_TYPES = {
  segment: "Entering a segment",
  custom: "Custom alert",
  score: "Score changes",
  activation_rate: "Activation changes",
  new_user: "New users",
};
