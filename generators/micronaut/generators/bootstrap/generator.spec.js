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

  describe('with the authorities of the entities', () => {
    const entities = [
      {
        name: 'Report',
        changelogDate: '20240101000001',
        entityAuthority: 'ROLE_MANAGER',
        entityReadAuthority: 'ROLE_USER',
        fields: [{ fieldName: 'title', fieldType: 'String' }],
      },
      { name: 'Note', changelogDate: '20240101000002', fields: [{ fieldName: 'title', fieldType: 'String' }] },
    ];

    beforeAll(async function () {
      await helpers
        .run(SUB_GENERATOR_NAMESPACE)
        .withJHipsterConfig({ authenticationType: 'jwt' }, entities)
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig({});
    });

    it('prepares the authorities of the routes: the writes ask entityAuthority, the reads it or entityReadAuthority', () => {
      expect(result.entities.Report).toMatchObject({
        entityWriteAuthorities: ['ROLE_MANAGER'],
        entityReadAuthorities: ['ROLE_MANAGER', 'ROLE_USER'],
        entityReadOnlyAuthorities: ['ROLE_USER'],
      });
      expect(result.entities.Note).toMatchObject({ entityWriteAuthorities: [], entityReadAuthorities: [], entityReadOnlyAuthorities: [] });
      // The built-in Authority is an admin entity
      expect(result.entities.Authority).toMatchObject({ entityWriteAuthorities: ['ROLE_ADMIN'], entityReadOnlyAuthorities: [] });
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

  describe('a search engine', () => {
    const run = (config, entities) =>
      helpers
        .run(SUB_GENERATOR_NAMESPACE)
        .withJHipsterConfig(config, entities)
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig({})
        .then(() => undefined);

    it('of the application is refused', async () => {
      await expect(run({ searchEngine: 'elasticsearch' })).rejects.toThrow(/searchEngine is set: the blueprint supports no search engine/);
    });

    it('of an entity is refused', async () => {
      const entities = [{ name: 'Note', searchEngine: 'elasticsearch', fields: [{ fieldName: 'title', fieldType: 'String' }] }];
      await expect(run({}, entities)).rejects.toThrow(/The entities Note have a search engine/);
    });

    it('set to no is accepted', async () => {
      await expect(run({ searchEngine: 'no' })).resolves.toBeUndefined();
    });
  });

  describe('an option the blueprint does not implement', () => {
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

    for (const databaseType of ['mongodb', 'cassandra', 'couchbase', 'neo4j', 'no']) {
      it(`databaseType ${databaseType} is refused`, async () => {
        await expect(run({ databaseType })).rejects.toThrow(
          new RegExp(`databaseType is ${databaseType}: the blueprint supports SQL databases only`),
        );
      });
    }

    it('applicationType gateway is refused', async () => {
      await expect(run({ applicationType: 'gateway' })).rejects.toThrow(/applicationType is gateway: the blueprint has no gateway/);
    });

    it('a reactive gateway is refused as a gateway', async () => {
      await expect(run({ applicationType: 'gateway', reactive: true })).rejects.toThrow(/applicationType is gateway/);
    });

    it('reactive true is refused', async () => {
      await expect(run({ reactive: true })).rejects.toThrow(/reactive is true: the blueprint has no reactive application/);
    });

    it('is accepted when not asked: a SQL microservice that is not reactive', async () => {
      await expect(run({ applicationType: 'microservice', reactive: false, databaseType: 'sql' })).resolves.toBeUndefined();
    });
  });
});
