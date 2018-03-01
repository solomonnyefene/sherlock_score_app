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

    if (!score) {
      return 'no score selected';
    }
  },

  attributes: {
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
