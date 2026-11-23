import { describe, expect, it } from 'vitest';

import { getGithubSamplesGroup, getGithubSamplesGroups } from 'generator-jhipster/ci';

import {
  WORKFLOWS,
  describeChangedSamples,
  describeSample,
  describeSampleGroups,
  samplesGroupFolder,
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

  it('should give the samples of the matrix of every workflow for any change', async () => {
    const changed = await describeChangedSamples(['generators/micronaut/files.js']);
    expect(Object.keys(changed).sort()).toEqual([...WORKFLOWS].sort());
  });
});
