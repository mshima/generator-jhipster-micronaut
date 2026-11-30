import { beforeAll, describe, expect, it } from 'vitest';

import { defaultHelpers as helpers, result } from 'generator-jhipster/testing';

const SUB_GENERATOR = 'micronaut:bootstrap';
const SUB_GENERATOR_NAMESPACE = `jhipster-micronaut:${SUB_GENERATOR}`;

describe('SubGenerator micronaut:bootstrap of micronaut JHipster blueprint', () => {
  describe('run', () => {
    beforeAll(async function () {
      await helpers
        .run(SUB_GENERATOR_NAMESPACE)
        .withJHipsterConfig()
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig({});
    });

    it('should succeed', () => {
      expect(result.getStateSnapshot()).toMatchSnapshot();
    });
  });

  describe('an entity related to User', () => {
    const entities = [
      {
        name: 'Note',
        fields: [{ fieldName: 'title', fieldType: 'String' }],
        relationships: [{ relationshipName: 'user', otherEntityName: 'user', relationshipType: 'many-to-one', otherEntityField: 'login' }],
      },
    ];
    const run = config => async () => {
      await helpers
        .run(SUB_GENERATOR_NAMESPACE)
        .withJHipsterConfig(config, entities)
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig({});
    };

    it('is refused with OAuth2, by design', async () => {
      await expect(run({ authenticationType: 'oauth2' })()).rejects.toThrow(
        /The entities Note are related to User or Authority: with OAuth2, by design, the application keeps no user of its own/,
      );
    });

    it('is accepted with JWT', async () => {
      await expect(run({ authenticationType: 'jwt' })()).resolves.toBeUndefined();
    });
  });

  describe('syncUserWithIdp', () => {
    it('is refused with OAuth2, by design', async () => {
      await expect(
        helpers
          .run(SUB_GENERATOR_NAMESPACE)
          .withJHipsterConfig({ authenticationType: 'oauth2', syncUserWithIdp: true })
          .withOptions({
            ignoreNeedlesError: true,
          })
          .withJHipsterGenerators()
          .withConfiguredBlueprint()
          .withBlueprintConfig({})
          .then(() => undefined),
      ).rejects.toThrow(/syncUserWithIdp is set: with OAuth2, by design, the application keeps no user of its own/);
    });
  });

  describe('skipUserManagement', () => {
    const run = config =>
      helpers
        .run(SUB_GENERATOR_NAMESPACE)
        .withJHipsterConfig(config)
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig({})
        .then(() => undefined);

    it('false is refused with OAuth2, the users being the ones of the identity provider', async () => {
      await expect(run({ authenticationType: 'oauth2', skipUserManagement: false })).rejects.toThrow(
        /skipUserManagement is false: with OAuth2 the users are the ones of the identity provider/,
      );
    });

    it('true is accepted with OAuth2', async () => {
      await expect(run({ authenticationType: 'oauth2', skipUserManagement: true })).resolves.toBeUndefined();
    });

    it('false is accepted with JWT', async () => {
      await expect(run({ authenticationType: 'jwt', skipUserManagement: false })).resolves.toBeUndefined();
    });
  });
});
