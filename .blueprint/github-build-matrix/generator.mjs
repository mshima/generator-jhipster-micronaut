import { getGithubOutputFile, setGithubTaskOutput } from 'generator-jhipster/ci';
import BaseCoreGenerator from 'generator-jhipster/generators/base-core';

import { WORKFLOWS, samplesGroupMatrix, samplesGroupOf } from '../describe-samples/support/describe-samples.mjs';

export default class extends BaseCoreGenerator {
  /** @type {string} */
  samplesGroup;
  /** @type {object} */
  matrix;

  get [BaseCoreGenerator.WRITING]() {
    return this.asAnyTaskGroup({
      async buildMatrix() {
        const { samplesGroup = 'samples' } = this;
        if (!samplesGroupOf(samplesGroup)) {
          throw new Error(`Samples group ${samplesGroup} not found, expected one of ${WORKFLOWS.join(', ')}`);
        }
        this.matrix = samplesGroupMatrix(samplesGroup);
        const githubOutputFile = getGithubOutputFile();
        this.log.info('matrix', this.matrix);
        if (githubOutputFile) {
          setGithubTaskOutput('matrix', JSON.stringify(this.matrix));
        }
      },
    });
  }
}
