import os from 'os';

import chalk from 'chalk';
import { createNeedleCallback } from 'generator-jhipster/generators/base-core/support';
import { addJavaAnnotation, createKeyStore } from 'generator-jhipster/generators/java/support';
import { parseMavenPom } from 'generator-jhipster/generators/java-simple-application/generators/maven/support';
import BaseApplicationGenerator from 'generator-jhipster/generators/server';
import { createBase64Secret } from 'generator-jhipster/utils';

import { serverTestFrameworkChoices } from './command.js';
import { entityFiles } from './entity-files.js';
import { writeFiles } from './files.js';

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    super(args, opts, features);
  }

  async beforeQueue() {
    this.jhipsterTemplatesFolders.push(
      // For error.html file
      this.fetchFromInstalledJHipster('spring-boot/templates'),
      // For messages.properties files
      this.fetchFromInstalledJHipster('server/generators/i18n/templates'),
      // For _global_partials_entity_/field_validators file
      this.fetchFromInstalledJHipster('java/generators/domain/templates'),
    );
    await this.dependsOnJHipster('jhipster-micronaut:micronaut:bootstrap');
    await this.dependsOnJHipster('server');
    await this.dependsOnJHipster('java');
    await this.dependsOnJHipster('jhipster:java-simple-application:build-tool');
    await this.dependsOnJHipster('jhipster:java:server');
  }

  get [BaseApplicationGenerator.PROMPTING]() {
    return this.asPromptingTaskGroup({
      prepareForPrompt({ control }) {
        // A framework is a name: an earlier generation added an empty list at each run, removed here
        this.jhipsterConfig.testFrameworks = (this.jhipsterConfig.testFrameworks ?? []).filter(framework => typeof framework === 'string');

        const supportedServerOptions = serverTestFrameworkChoices.map(({ value }) => value);
        const serverTestFrameworks = [
          ...(this.jhipsterConfig.serverTestFrameworks ?? []),
          ...this.jhipsterConfig.testFrameworks.filter(framework => supportedServerOptions.includes(framework)),
        ];
        if (serverTestFrameworks.length > 0) {
          this.jhipsterConfig.serverTestFrameworks = serverTestFrameworks;
          this.jhipsterConfig.testFrameworks = this.jhipsterConfig.testFrameworks.filter(
            framework => !supportedServerOptions.includes(framework),
          );
        } else if (control.existingProject) {
          this.jhipsterConfig.serverTestFrameworks = [];
        }
      },
      async prompting({ control }) {
        if (control.existingProject && this.options.askAnswered !== true) return;
        await this.promptCurrentJHipsterCommand();
      },
      loadFromPrompt() {
        this.jhipsterConfig.testFrameworks = [
          ...new Set([...this.jhipsterConfig.testFrameworks, ...this.jhipsterConfig.serverTestFrameworks]),
        ];
        this.jhipsterConfig.serverTestFrameworks = [];
      },
    });
  }

  get [BaseApplicationGenerator.CONFIGURING]() {
    return this.asConfiguringTaskGroup({
      async configuringTemplateTask() {
        if (this.jhipsterConfigWithDefaults.authenticationType === 'jwt') {
          this.jhipsterConfig.jwtSecretKey = this.jhipsterConfig.jwtSecretKey ?? createBase64Secret(64, this.options.reproducibleTests);
        }
      },
    });
  }

  get [BaseApplicationGenerator.COMPOSING]() {
    return this.asComposingTaskGroup({
      async composing() {
        const {
          authenticationType,
          enableTranslation,
          databaseType,
          cacheProvider,
          skipClient,
          clientFramework = 'no',
        } = this.jhipsterConfigWithDefaults;

        await this.composeWithJHipster('jhipster-micronaut:micronaut:base-dependencies');
        await this.composeWithJHipster('jhipster-micronaut:micronaut:user-management');
        if (authenticationType === 'jwt') {
          await this.composeWithJHipster('jhipster-micronaut:micronaut:jwt');
        }
        if (authenticationType === 'oauth2') {
          await this.composeWithJHipster('jhipster-micronaut:micronaut:oauth2');
        }
        if (authenticationType === 'session') {
          await this.composeWithJHipster('jhipster-micronaut:micronaut:session');
        }
        if (databaseType === 'sql') {
          await this.composeWithJHipster('jhipster-micronaut:micronaut:data-relational');
        }
        await this.composeWithJHipster('jhipster:java:i18n');
        await this.composeWithJHipster('jhipster:java:domain');
        await this.composeWithJHipster('jhipster:java-simple-application:code-quality');
        await this.composeWithJHipster('jhipster:java-simple-application:jib');
        await this.composeWithJHipster('docker');

        if (!skipClient && clientFramework !== 'no') {
          await this.composeWithJHipster('jhipster:java:node');
        }

        // We don't expose client/server to cli, composing with languages is used for test purposes.
        if (enableTranslation) {
          const languagesGenerator = await this.composeWithJHipster('languages');
          languagesGenerator.writeJavaLanguageFiles = true;
        }
        if (databaseType === 'sql') {
          await this.composeWithJHipster('liquibase');
        }
        if (['ehcache', 'caffeine', 'hazelcast', 'infinispan', 'memcached', 'redis'].includes(cacheProvider)) {
          await this.composeWithJHipster('jhipster-micronaut:micronaut:cache');
        }
      },
    });
  }

  get [BaseApplicationGenerator.LOADING]() {
    return this.asLoadingTaskGroup({
      loadMicronautPlatformPom({ application }) {
        const pomFile = this.readTemplate(this.templatePath('../resources/micronaut-platform.pom')).toString();
        const pom = parseMavenPom(pomFile);
        Object.assign(application.javaManagedProperties, pom.project.properties);

        // Liquibase generator uses this property, otherwise it will be used from gradle's dependenciesManagement plugin.
        application.javaDependencies.liquibase = application.javaManagedProperties['liquibase.version'];
        // Required by Liquibase generator due to liquibase-maven-plugin
        application.javaDependencies.h2 = application.javaManagedProperties['h2.version'];
      },
    });
  }

  get [BaseApplicationGenerator.PREPARING]() {
    return this.asPreparingTaskGroup({
      addLogNeedles({ source, application }) {
        source.addIntegrationTestAnnotation = ({ package: packageName, annotation }) =>
          this.editFile(this.destinationPath(`${application.javaPackageTestDir}IntegrationTest.java`), content =>
            addJavaAnnotation(content, { package: packageName, annotation }),
          );
        source.addLogbackMainLog = ({ name, level }) =>
          this.editFile(
            this.destinationPath(`${application.srcMainResources}logback.xml`),
            createNeedleCallback({
              needle: 'logback-add-log',
              contentToAdd: `<logger name="${name}" level="${level}"/>`,
            }),
          );
        source.addLogbackTestLog = ({ name, level }) =>
          this.editFile(
            this.destinationPath(`${application.srcTestResources}logback.xml`),
            createNeedleCallback({
              needle: 'logback-add-log',
              contentToAdd: `<logger name="${name}" level="${level}"/>`,
            }),
          );
      },
    });
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      ...writeFiles.call(this),
      generateKeyStore({ application }) {
        // The self-signed sample KeyStore of the tls-samples environment, written once: its password is public.
        const keyStoreFile = this.destinationPath(`${application.srcMainResources}config/tls/keystore-samples.p12`);
        if (this.fs.exists(keyStoreFile)) {
          this.writeDestination(keyStoreFile, this.fs.read(keyStoreFile, { raw: true }), { metadata: { writeOnce: true } });
        } else {
          const creationTimestamp = this.options.reproducibleSecrets ? this.jhipsterConfig.creationTimestamp : undefined;
          this.writeDestination(keyStoreFile, createKeyStore({ packageName: application.packageName, creationTimestamp }), {
            metadata: { writeOnce: true },
          });
        }
      },
    });
  }

  get [BaseApplicationGenerator.WRITING_ENTITIES]() {
    return this.asWritingTaskGroup({
      async writeMicronautServerFiles({ application, entities }) {
        const rootTemplatesPath = application.reactive ? ['reactive', ''] : undefined;
        for (const entity of entities.filter(entity => !entity.skipServer && !entity.builtIn)) {
          this.writeFiles({
            sections: entityFiles,
            context: { ...application, ...entity },
            rootTemplatesPath,
          });
        }
      },
    });
  }

  get [BaseApplicationGenerator.POST_WRITING]() {
    return this.asPostWritingTaskGroup({
      addMicronautGradleScript({ application, source }) {
        if (application.buildToolGradle) {
          source.applyFromGradle({ script: 'gradle/micronaut.gradle' });
        }
      },
      addMysqlSleep({ application }) {
        if (application.prodDatabaseTypeMysql) {
          this.editFile(`${application.dockerServicesDir}mysql.yml`, content =>
            content
              .replace(/test: [^\n]*/, "test: ['CMD-SHELL', 'mysql -e \"SHOW DATABASES;\" && sleep 5']")
              .replace('timeout: 5s', 'timeout: 10s'),
          );
        }
      },
      packageJsonCustomizations({ application }) {
        this.packageJson.merge({
          scripts: {
            'backend:nohttp:test': '',
            'backend:doc:test': '',
          },
        });
        if (application.buildToolGradle) {
          this.editFile('package.json', contents => contents.replaceAll(' bootJar ', ' shadowJar '));
        }
        if (application.applicationTypeMicroservice) {
          // generator-jhipster waits for a microservice behind its gateway (gatewayServerPort), which a microservice
          // generated alone has not: it waits for the microservice itself.
          const timeout = application.authenticationTypeOauth2 ? 360000 : 180000;
          this.packageJson.merge({
            scripts: {
              'ci:server:await': `echo "Waiting for server at port $npm_package_config_backend_port to start" && wait-on -t ${timeout} http-get://127.0.0.1:$npm_package_config_backend_port/management/health/readiness && echo "Server at port $npm_package_config_backend_port started"`,
            },
          });
        }
        // The application reads its environments from micronaut.environments and its log levels from logger.levels.*,
        // both given to the JVM, before -jar.
        const scripts = this.packageJson.createStorage('scripts');
        const logLevels = ['ROOT', 'tech.jhipster', application.packageName].map(logger => `-Dlogger.levels.${logger}=OFF`).join(' ');
        // The tests run without the logs of the framework too, as the JHipster reference application
        const testLogLevels = `${logLevels} -Dlogger.levels.io.micronaut=OFF`;
        // The e2e server gets the sample secrets, as the JHipster reference application (application-secret-samples.yml)
        const environments = `$npm_package_config_default_environment,e2e${application.e2eTls ? ',tls,tls-samples' : ''},secret-samples`;
        const jvmOptions = application.cacheProviderRedis ? '--add-opens java.base/java.util=ALL-UNNAMED ' : '';
        scripts.set({
          'ci:e2e:server:start': `java ${jvmOptions}-Dmicronaut.environments=${environments} ${logLevels} -jar ${application.javaPackagingDestDir}e2e.$npm_package_config_packaging`,
        });
        if (application.buildToolMaven) {
          const excludeWebapp = application.skipClient
            ? ''
            : ` -Dskip.installnode${application.nodePackageManager} -Dskip.${application.nodePackageManager}`;
          scripts.set({
            'backend:unit:test': `./mvnw -ntp${excludeWebapp} verify --batch-mode ${testLogLevels}`,
            // The Micronaut plugin runs the application with a debugger port
            'backend:debug': './mvnw -Dmn.debug -Dmn.debug.host="*" -Dmn.debug.port=8000',
          });
        } else if (application.buildToolGradle) {
          scripts.set({
            // gradle/micronaut.gradle gives the logger.levels.* properties of Gradle to the test JVMs
            'backend:unit:test': `./gradlew test integrationTest${application.skipClient ? '' : ' -x webapp -x webapp_test'} ${testLogLevels}`,
          });
        }
        // Tries the application, as the JHipster reference application: cleans the build, so that the only jar is the one
        // of the production build, builds it, then runs it with the sample secrets (application-secret-samples.yml)
        scripts.set({
          'pretry-it': `./${application.buildToolGradle ? 'gradlew' : 'mvnw'} clean && npm run java:jar:prod`,
          'try-it': `java ${jvmOptions}-Dmicronaut.environments=prod,secret-samples -jar ${application.javaPackagingDestDir}${application.buildToolGradle ? '*-all' : `${application.dasherizedBaseName}-*`}.jar`,
        });
        // The application is packaged as a jar only
        for (const script of ['java:war', 'java:war:dev', 'java:war:prod']) {
          scripts.delete(script);
        }
      },
    });
  }

  get [BaseApplicationGenerator.POST_WRITING_ENTITIES]() {
    return this.asPostWritingEntitiesTaskGroup({
      removeJibAnsiEnvironment({ application }) {
        // After the writes of jib (postWriting): a variable of the JHipster reference application, which this one does not read
        if (application.buildToolMaven) {
          this.editFile('pom.xml', content => content.replace(/\n\s*<SPRING_OUTPUT_ANSI_ENABLED>ALWAYS<\/SPRING_OUTPUT_ANSI_ENABLED>/, ''));
        } else if (application.buildToolGradle) {
          this.editFile('buildSrc/src/main/groovy/jhipster.docker-conventions.gradle', content =>
            content.replace(/\n\s*SPRING_OUTPUT_ANSI_ENABLED: "ALWAYS",/, ''),
          );
        }
      },
      customizeMapstruct({ entities, application }) {
        for (const entity of entities.filter(entity => !entity.skipServer && !entity.builtIn && entity.dtoMapstruct)) {
          this.editFile(
            `src/main/java/${entity.entityAbsoluteFolder}/service/dto/${entity.dtoClass}.java`,
            content =>
              content.replace(
                'import java.io.Serializable;',
                `import io.micronaut.core.annotation.Introspected;
import java.io.Serializable;`,
              ),
            content =>
              content.replace(
                '\npublic class',
                `
@Introspected
public class`,
              ),
          );

          const hasUserRelationship = entity.relationships.find(({ otherEntity }) => otherEntity === application.user);
          let replacement = 'componentModel = MappingConstants.ComponentModel.JAKARTA';
          if (hasUserRelationship) {
            replacement += ', uses = UserMapper.class';
          }

          this.editFile(
            `src/main/java/${entity.entityAbsoluteFolder}/service/mapper/${entity.entityClass}Mapper.java`,
            content => content.replace('componentModel = "spring"', replacement),
            // UserMapper is in the package of the application: an entity of another package imports it.
            content => {
              if (!hasUserRelationship || entity.entityAbsolutePackage === application.packageName) return content;
              if (!content.includes('\nimport org.mapstruct.*;')) {
                throw new Error(`The imports of ${entity.entityClass}Mapper.java were not found`);
              }
              return content.replace(
                '\nimport org.mapstruct.*;',
                `\nimport ${application.packageName}.service.mapper.UserMapper;\nimport org.mapstruct.*;`,
              );
            },
          );
        }
      },
    });
  }

  get [BaseApplicationGenerator.END]() {
    return this.asEndTaskGroup({
      end() {
        this.log.ok('Micronaut application generated successfully.');

        let executable = 'mvnw';
        if (this.jhipsterConfigWithDefaults.buildTool === 'gradle') {
          executable = 'gradlew';
        }
        let logMsgComment = '';
        if (os.platform() === 'win32') {
          logMsgComment = ` (${chalk.yellow.bold(executable)} if using Windows Command Prompt)`;
        }
        this.log(chalk.green(`  Run your Micronaut application:\n  ${chalk.yellow.bold(`./${executable}`)}${logMsgComment}`));
      },
    });
  }
}
