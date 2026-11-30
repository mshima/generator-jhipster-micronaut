import { describe, expect, it } from 'vitest';

import { getGithubSamplesGroup, getGithubSamplesGroups } from 'generator-jhipster/ci';

import {
  WORKFLOWS,
  describeChangedSamples,
  describeSample,
  describeSampleGroups,
  samplesGroupFolder,
  samplesGroupMatrix,
  samplesGroups,
} from './describe-samples.mjs';

describe('describe-samples', () => {
  it('should list every samples group of the folder', async () => {
    expect([...WORKFLOWS].sort()).toEqual((await getGithubSamplesGroups(samplesGroupFolder)).sort());
  });

  it('should read the samples of every workflow synchronously, the ones getGithubSamplesGroup reads', async () => {
    for (const group of WORKFLOWS) {
      expect(samplesGroups[group]).toEqual((await getGithubSamplesGroup(samplesGroupFolder, group)).samples);
    }
  });

  it('should describe every sample by its name, with the jdl it is generated from', () => {
    for (const [group, { samples }] of Object.entries(describeSampleGroups())) {
      for (const name of samples) {
        expect(describeSample(name)).toMatchObject({ workflow: group, jobName: name, defaultCommand: 'jdl' });
      }
    }
  });

  it('should generate the microservice-stack samples as a workspace, a job each with the java version', () => {
    expect(describeSampleGroups()['microservice-stack']).toEqual({
      samples: ['microservice-stack-cypress', 'microservice-stack-playwright'],
    });
    for (const job of samplesGroupMatrix('microservice-stack').include) {
      expect(job).toMatchObject({
        'samples-group': 'microservice-stack',
        'sample-type': 'jdl',
        'java-version': '25',
        generatorOptions: { workspaces: true, monorepository: true },
      });
    }
  });

  it('should give the samples of the matrix of every workflow for any change', async () => {
    const changed = await describeChangedSamples(['generators/micronaut/files.js']);
    // A workflow whose samples are all disabled, like the parity ones, has no job.
    const workflowsWithJobs = WORKFLOWS.filter(group => samplesGroupMatrix(group).include.length > 0);
    expect(Object.keys(changed).sort()).toEqual(workflowsWithJobs.sort());
  });
});
