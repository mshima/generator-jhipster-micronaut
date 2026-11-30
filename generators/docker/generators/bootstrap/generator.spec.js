import { beforeAll, describe, expect, it } from 'vitest';

import { defaultHelpers as helpers, result } from 'generator-jhipster/testing';

const SUB_GENERATOR = 'docker:bootstrap';
const BLUEPRINT_NAMESPACE = `jhipster:${SUB_GENERATOR}`;

describe('SubGenerator docker:bootstrap of micronaut JHipster blueprint', () => {
  describe('run', () => {
    beforeAll(async function () {
      await helpers
        .run(BLUEPRINT_NAMESPACE)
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

  describe('with a microservice of the eureka service discovery', () => {
    beforeAll(async function () {
      await helpers
        .run('jhipster:docker')
        .withJHipsterConfig({
          baseName: 'notes',
          applicationType: 'microservice',
          serviceDiscoveryType: 'eureka',
          databaseType: 'sql',
          prodDatabaseType: 'postgresql',
        })
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig({});
    });

    it('should give the JHipster Registry, eureka and config server, to the application', () => {
      expect(result.application.dockerApplicationEnvironment).toMatchObject({
        EUREKA_CLIENT_DEFAULT_ZONE: 'http://admin:$${jhipster.registry.password}@jhipster-registry:8761/eureka',
        SPRING_CLOUD_CONFIG_URI: 'http://admin:$${jhipster.registry.password}@jhipster-registry:8761/config',
        JDBC_URL: 'jdbc:postgresql://postgresql:5432/notes',
      });
    });

    it('should give the database service of the deployment, prefixed by the application, to a deployment', () => {
      expect(result.application.dockerDeploymentEnvironment).toMatchObject({
        JDBC_URL: 'jdbc:postgresql://notes-postgresql:5432/notes',
        JDBC_USERNAME: 'notes',
      });
    });
  });
});
