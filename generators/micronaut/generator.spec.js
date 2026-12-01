import { beforeAll, describe, expect, it } from 'vitest';
import { join } from 'node:path';

import { defaultHelpers as helpers, result } from 'generator-jhipster/testing';

const BLUEPRINT_NAMESPACE = `jhipster-micronaut:micronaut`;

describe('SubGenerator server of micronaut JHipster blueprint', () => {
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
        .withBlueprintConfig();
    });

    it('should succeed', () => {
      expect(result.getStateSnapshot()).toMatchSnapshot();
    });
  });

  describe('generated twice over the same config', () => {
    let firstYoRc;
    let secondYoRc;

    beforeAll(async function () {
      const first = await helpers
        .run(BLUEPRINT_NAMESPACE)
        .withJHipsterConfig({ testFrameworks: ['cypress'] })
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig();
      firstYoRc = first.fs.read(join(first.cwd, '.yo-rc.json'));
      // A new generation over the .yo-rc.json the first one wrote
      const second = await helpers
        .run(BLUEPRINT_NAMESPACE)
        .withFiles({ '.yo-rc.json': firstYoRc })
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint();
      secondYoRc = second.fs.read(join(second.cwd, '.yo-rc.json'));
    });

    it('keeps the .yo-rc.json as the first generation wrote it', () => {
      expect(JSON.parse(firstYoRc)['generator-jhipster'].testFrameworks).toEqual(['cypress']);
      expect(secondYoRc).toEqual(firstYoRc);
    });
  });

  describe('with an entity authority other than ROLE_ADMIN', () => {
    beforeAll(async function () {
      await helpers
        .run(BLUEPRINT_NAMESPACE)
        .withJHipsterConfig({ authenticationType: 'jwt' }, [
          { name: 'Authority', entityAuthority: 'ROLE_MANAGER' },
          {
            name: 'Report',
            changelogDate: '20240101000001',
            entityAuthority: 'ROLE_MANAGER',
            entityReadAuthority: 'ROLE_USER',
            fields: [{ fieldName: 'title', fieldType: 'String' }],
          },
        ])
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig();
    });

    it('runs the tests of Authority as a user with its entity authority', () => {
      result.assertFileContent(
        'src/test/java/com/mycompany/myapp/web/rest/AuthorityResourceIT.java',
        'private static final String AUTHORITY = "ROLE_MANAGER";',
      );
      result.assertFileContent('src/main/java/com/mycompany/myapp/web/rest/AuthorityResource.java', '@Secured("ROLE_MANAGER")');
    });

    it('runs the tests of the routes of an entity as a user with its entity authority', () => {
      result.assertFileContent(
        'src/test/java/com/mycompany/myapp/web/rest/ReportResourceAuthorityIT.java',
        'private static final String[] WRITE_AUTHORITIES = { "ROLE_MANAGER" };',
      );
      result.assertFileContent(
        'src/test/java/com/mycompany/myapp/web/rest/ReportResourceAuthorityIT.java',
        'private static final String[] READ_ONLY_AUTHORITIES = { "ROLE_USER" };',
      );
      result.assertFileContent('src/main/java/com/mycompany/myapp/web/rest/ReportResource.java', '@Secured("ROLE_MANAGER")');
      result.assertFileContent(
        'src/main/java/com/mycompany/myapp/web/rest/ReportResource.java',
        '@Secured({ "ROLE_MANAGER", "ROLE_USER" })',
      );
    });
  });

  describe('with some entities', () => {
    beforeAll(async function () {
      await helpers
        .run(BLUEPRINT_NAMESPACE)
        .withJHipsterConfig(
          {
            creationTimestamp: 1596513172471,
          },
          [
            {
              name: 'Entity',
              dto: 'mapstruct',
              fields: [
                {
                  fieldName: 'name',
                  fieldType: 'String',
                },
              ],
            },
          ],
        )
        .withOptions({
          reproducible: true,
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig();
    });

    it('should succeed', () => {
      expect(result.getStateSnapshot()).toMatchSnapshot();
    });
  });

  describe('with gradle build tool', () => {
    beforeAll(async function () {
      await helpers
        .run(BLUEPRINT_NAMESPACE)
        .withJHipsterConfig({
          buildTool: 'gradle',
        })
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig();
    });

    it('should succeed', () => {
      expect(result.getStateSnapshot()).toMatchSnapshot();
    });
  });

  describe('with maven build tool', () => {
    beforeAll(async function () {
      await helpers
        .run(BLUEPRINT_NAMESPACE)
        .withJHipsterConfig({
          buildTool: 'maven',
        })
        .withOptions({
          ignoreNeedlesError: true,
        })
        .withJHipsterGenerators()
        .withConfiguredBlueprint()
        .withBlueprintConfig();
    });

    it('should succeed', () => {
      expect(result.getStateSnapshot()).toMatchSnapshot();
    });
  });
});
