import Scores from 'collections/scores';

/**
 * The population filter allows a filter to include whether a person is in a
 * segment or not.
 *
 * @attribute {number} population_id - The population ID.
 */
const ScoreMixin = {
  name: 'score',

  parse (attrs, product) {
    const { score_id } = attrs;

    if (score_id) {
      const scores = new Scores(null, { product })

      scores.fetch().then(() => {
        const score = scores.get(score_id);
        if (score) {
          attrs.score = score;
        }
      });
    }
  },

  hasError () {
    const score = this.get('score');

    if (!(score instanceof Score)) {
      return 'no population selected';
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
