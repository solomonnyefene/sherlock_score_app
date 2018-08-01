import Score from 'models/score';

const SCORE_COMPARISON_MODES = [
  'current',
  'increase',
  'decrease'
]

/**
 * The score filter allows a filter to include a score ID.
 *
 * @attribute {number} score_id - The score ID.
 */
const ScoreMixin = {
  name: 'score',

  hasError () {
    const score = this.get('score');

    if (!score && !this.get('scoreId')) {
      return 'no score selected';
    }
  },

  attributes: {
    scoreId: {
      set (scoreId) {
        this._attributes.scoreId = scoreId;
      },

      serialize (hash) {
        const { scoreId } = this._attributes;

        hash.score_id = scoreId;
      }
    },

    score: {
      set (score) {
        if (score instanceof Score) {
          this._attributes.score = score;
        }
      },

      serialize (hash) {
        const { score } = this._attributes;

        if (score instanceof Score) {
          hash.score_id = score.id;
        }
      }
    }
  }
};

export default ScoreMixin;
