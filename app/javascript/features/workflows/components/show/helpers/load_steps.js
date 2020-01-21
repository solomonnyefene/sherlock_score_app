import filter from 'lodash/filter';
import includes from 'lodash/includes';
import keyBy from 'lodash/keyBy';
import { useStateful } from 'react-hanger';

import traitsStore from '../../../../traits/stores/traits';
import { COMPARE_TO_OPTIONS } from 'features/filters/components/edit/trend_editor';
import {
  DEFAULT_GROUP_TRAITS,
  DEFAULT_USER_TRAITS,
  DISPLAY_TRAITS
} from '../../../constants';

export default (workflow, scoresStore) => {
  const initialScoreProfile =
    scoresStore.scores.items.find(({ id }) => id === workflow.score_id) || {};

  const scope = workflow.scope || 'user';
  const filterType =
    (workflow.custom_filter && workflow.custom_filter.type) || 'and';
  const operands = workflow.custom_filter && workflow.custom_filter.operands;
  const scoreOperands = (workflow.score_filter && operands) || null;
  const innerScoreType = workflow.score_filter && workflow.score_filter.type;
  const optionsByValue = keyBy(COMPARE_TO_OPTIONS, 'value');

  const defaultScoreType = {
    value: 'increase',
    label: 'increases by'
  };

  let scoreType = { ...defaultScoreType };
  const defaultScoreCompare = optionsByValue[null];
  let compareOption = { ...defaultScoreCompare };
  const scoreAmount =
    workflow.score_filter && workflow.score_filter.comparison_string;
  const ActivationAmount =
    workflow.activation_filter && workflow.activation_filter.comparison_string;

  const getTraits = (scope, isActivation) => {
    const { display_traits } = workflow;

    const {
      traits: { items = [] }
    } = traitsStore;

    const activation = isActivation
      ? [
          {
            value: 'activation_rate',
            label: 'Activation'
          }
        ]
      : [];

    const traits =
      scope === 'user' ? DEFAULT_USER_TRAITS : DEFAULT_GROUP_TRAITS;
    const allTraits = DISPLAY_TRAITS[scope];

    if (display_traits) {
      const defaultTraits = filter(allTraits, ({ value }) =>
        includes(display_traits, value)
      );
      const customTraits = filter(
        items,
        ({ id, scope: itemScope }) =>
          itemScope === scope &&
          includes(display_traits, `${scope}_trait_${id}`)
      ).map(({ id, name }) => ({
        value: `${scope}_trait_${id}`,
        label: name
      }));

      return [...customTraits, ...defaultTraits];
    }

    return [...activation, ...traits];
  };

  const getScore = _scope => ({
    scope: {
      value: _scope === 'user' ? 'user' : 'group',
      label: _scope === 'user' ? 'user' : 'account'
    }
  });

  switch (innerScoreType) {
    case 'score_trend':
      scoreType = workflow.score_filter.negate
        ? {
            value: 'decrease',
            label: 'decreases by'
          }
        : {
            value: 'increase',
            label: 'increases by'
          };

      compareOption = optionsByValue[workflow.score_filter.compare_to || null];
      break;

    case 'score':
      scoreType =
        workflow.score_filter.comparison_mode === 'greater_than'
          ? {
              value: 'rise',
              label: 'rises above'
            }
          : {
              value: 'drop',
              label: 'drops below'
            };
      break;

    default:
      scoreType = {
        value: 'increase',
        label: 'increases by'
      };
  }

  const isCustom = workflow.filter_type === 'custom';
  const isNewUser = workflow.filter_type === 'new_user';
  const isNewAccount = workflow.filter_type === 'new_account';

  return {
    channel: useStateful({
      key: workflow.channel,
      connectionAuthorizationId: workflow.connection_authorization_id,
      slackChannel: {
        value: workflow.slack_channel_id
      }
    }),
    trigger: useStateful({
      key: isNewAccount || isNewUser ? 'new_user' : workflow.filter_type,
      segment: {
        ...getScore(scope),
        value: workflow.segment_id,
        user: {
          operands: (scope === 'user' && operands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          operands: (scope === 'user' && operands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      },
      scoreProfile: {
        value: workflow.score_id,
        label: initialScoreProfile.name
      },
      activation_rate: {
        ...getScore(scope),
        user: {
          id: workflow.activation_id || 0,
          amount: (scope === 'user' && ActivationAmount) || 0,
          operands: (scope === 'user' && scoreOperands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          id: workflow.activation_id || 0,
          amount: (scope !== 'user' && ActivationAmount) || 0,
          operands: (scope !== 'user' && scoreOperands) || null,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      },
      custom: {
        scope: {
          value: isCustom && scope !== 'user' ? 'group' : 'user',
          label: isCustom && scope !== 'user' ? 'account' : 'user'
        },
        user: {
          operands: (scope === 'user' && operands) || [],
          type: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          operands: (scope === 'account' && operands) || [],
          type: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      },
      new_user: {
        scope: 'user',
        type: workflow.new_user_action || 'signed_up',
        operands: (scope === 'user' && scoreOperands) || null,
        new_user_action: 'signed_up',
        filterType: {
          value: filterType,
          label: filterType === 'and' ? 'all' : 'any'
        }
      },
      score: {
        ...getScore(scope),
        user: {
          type: (scope === 'user' && scoreType) || defaultScoreType,
          amount: (scope === 'user' && scoreAmount) || 0,
          operands: (scope === 'user' && scoreOperands) || null,
          compare: (scope === 'user' && compareOption) || defaultScoreCompare,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        },
        group: {
          type: (scope !== 'user' && scoreType) || defaultScoreType,
          amount: (scope !== 'user' && scoreAmount) || 0,
          operands: (scope !== 'user' && scoreOperands) || null,
          compare: (scope === 'user' && compareOption) || defaultScoreCompare,
          filterType: {
            value: filterType,
            label: filterType === 'and' ? 'all' : 'any'
          }
        }
      }
    }),
    frequency: useStateful({
      key: workflow.frequency
    }),
    traits: useStateful({
      key: 'display_traits',
      display: {
        user: getTraits('user', Boolean(workflow.activation_id)),
        group: getTraits('group', Boolean(workflow.activation_id))
      }
    })
  };
};
