:hammer: **WORK IN PROGRESS** :hammer:

This module is the scaffolding required to generate insights at the user, account and aggregate (score) level.

Each scope has two main components, the generator and the data provider:
- the data provider's job is to fetch the applicable raw data, and to provide high-level methods to access data and aid with branching.
- the generator uses the data provider to generate insights. I envisage insights reading like a story, providing the "who", "what" and "why". To help with the storytelling process, insights will have inline graphs, annotations and recommendations. The generators will essentially be large decision trees where we manually branch on patterns in the data when determining which story components to generate. Given that our data model is simple, I think this is a reasonable approach vs. something like machine learning.

To tell a good story, we'll need a large number of branches that cover a variety of patterns. The data provider should provide high-level _literate_ methods so that the generator is as readable as possible – we want to minimize cognitive load as cyclomatic complexity increases.

To minimize frontend work, the insights will declaratively specify which graphs to render, and their data, using something like [BBcodes](https://en.wikipedia.org/wiki/BBCode). That way, we'll only have to write one renderer on the FE and be able to generate supplementary content as necessary.
