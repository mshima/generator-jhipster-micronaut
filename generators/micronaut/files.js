/**
 * Copyright 2019-2026 the original author or authors from the JHipster project.
 *
 * This file is part of the JHipster project, see https://www.jhipster.tech/
 * for more information.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {
  javaMainPackageTemplatesBlock,
  javaMainResourceTemplatesBlock,
  javaTestPackageTemplatesBlock,
  javaTestResourceTemplatesBlock,
} from 'generator-jhipster/generators/java/support';

/**
 * The default is to use a file path string. It implies use of the template method.
 * For any other config an object { file:.., method:.., template:.. } can be used
 */
export const serverFiles = {
  readme: [{ templates: ['README.md.jhi.micronaut'] }],
  serverResources: [
    javaMainResourceTemplatesBlock({
      condition: generator => generator.devDatabaseType === 'h2Disk' || generator.devDatabaseType === 'h2Memory',
      templates: [{ file: 'h2.server.properties', renameTo: () => '.h2.server.properties' }],
    }),
    javaMainResourceTemplatesBlock({
      templates: [{ file: 'templates/error.html', renameTo: () => 'views/error.html' }],
    }),
  ],
  micronautResources: [
    javaMainResourceTemplatesBlock({
      condition: generator => !!generator.enableSwaggerCodegen,
      templates: ['swagger/api.yml'],
    }),
    javaMainResourceTemplatesBlock({
      templates: [
        { file: 'logback.xml' },
        { file: 'application.yml' },
        { file: 'application-dev.yml' },
        { file: 'application-tls.yml' },
        { file: 'application-tls-samples.yml' },
        { file: 'application-prod.yml' },
        { file: 'application-secret-samples.yml' },
      ],
    }),
    javaTestResourceTemplatesBlock({
      templates: [{ file: 'logback.xml' }, { file: 'application-test.yml' }],
    }),
  ],
  serverMicroserviceAndGateway: [
    javaMainResourceTemplatesBlock({
      condition: generator => generator.serviceDiscoveryAny,
      templates: [{ file: 'bootstrap.yml' }],
    }),
    javaMainResourceTemplatesBlock({
      condition: generator => generator.serviceDiscoveryEureka,
      templates: [{ file: 'bootstrap-secret-samples.yml' }],
    }),
    javaTestResourceTemplatesBlock({
      condition: generator => generator.serviceDiscoveryAny,
      templates: [{ file: 'bootstrap-test.yml' }],
    }),
  ],
  // TODO WIP Adding files in here, will need to properly conditional and remove some in the future
  serverJavaApp: [
    javaMainPackageTemplatesBlock({
      templates: ['_mainClass_.java'],
    }),
  ],
  // I'm going to organize these by package, for lack of a better means of organizing right now
  serverJavaConfig: [
    javaMainPackageTemplatesBlock({
      templates: [
        'config/ActiveProfilesInfoSource.java',
        'config/ApplicationProperties.java',
        'config/CorsFilter.java',
        'config/Constants.java',
        'config/JacksonConfiguration.java',
        'config/JsonTypesConfiguration.java',
        'config/ProblemModule.java',
        'config/JHipsterConfigurationEndpoint.java',
        'config/JHipsterLoggersEndpoint.java',
        'config/LoggingConfiguration.java',
        'config/MessagesBundleMessageSource.java',
        'config/SnakeCasePhysicalNamingStrategy.java',
        'config/metric/JHipsterMetricsEndpoint.java',
      ],
    }),
    javaMainPackageTemplatesBlock({
      condition: generator => generator.serviceDiscoveryType === 'eureka',
      templates: ['config/EurekaRegistrationUrls.java'],
    }),
    javaTestPackageTemplatesBlock({
      condition: generator => generator.serviceDiscoveryType === 'eureka',
      templates: ['config/EurekaRegistrationUrlsTest.java'],
    }),
    javaTestPackageTemplatesBlock({
      condition: generator => generator.cacheProvider === 'redis',
      templates: ['RedisTestContainerExtension.java'],
    }),
  ],
  serverJavaOpenApi: [
    javaMainPackageTemplatesBlock({
      templates: ['web/rest/SwaggerResource.java'],
    }),
  ],
  serverJavaSecurity: [
    javaMainPackageTemplatesBlock({
      templates: [
        'security/AuthoritiesConstants.java',
        'security/NotAuthenticatedResponse.java',
        'security/PathSecurityRule.java',
        'security/RequestFirewallFilter.java',
        'security/SecurityUtils.java',
        'security/SecurityHeaderFilter.java',
        'security/SensitiveEndpointAuthorityRule.java',
      ],
    }),
    javaMainPackageTemplatesBlock({
      condition: generator => generator.authenticationTypeJwt || generator.authenticationTypeOauth2,
      templates: ['security/ExpiredTokenClaimsValidator.java'],
    }),
  ],
  serverJavaService: [
    javaMainPackageTemplatesBlock({
      templates: ['service/util/RandomUtil.java'],
    }),
  ],
  serverJavaUtil: [
    javaMainPackageTemplatesBlock({
      templates: [
        'util/HeaderUtil.java',
        'util/PathSegment.java',
        'util/JHipsterProperties.java',
        'util/MergePatch.java',
        'util/PageableRequestBinder.java',
        'util/PaginationUtil.java',
      ],
    }),
    javaMainPackageTemplatesBlock({
      // The criteria of the entities with filter are read from the parameters of the request.
      condition: generator => generator.anyEntityJpaMetamodelFiltering,
      templates: ['util/QueryCriteria.java', 'util/QueryCriteriaBinder.java'],
    }),
  ],
  serverJavaRest: [
    javaMainPackageTemplatesBlock({
      templates: [
        // Handlers
        'web/rest/errors/handlers/AbstractThrowableProblemHandler.java',
        'web/rest/errors/handlers/OptionsHandler.java',
        'web/rest/errors/handlers/ProblemErrorResponseProcessor.java',
        'web/rest/errors/handlers/ProblemHandler.java',
        'web/rest/errors/handlers/ProblemRejectionHandler.java',
        // Errors
        'web/rest/errors/BadRequestAlertException.java',
        'web/rest/errors/ErrorConstants.java',
        'web/rest/errors/FieldErrorVM.java',
        'web/rest/errors/ObjectName.java',
        // Sort
        'domain/NotSortable.java',
        'web/rest/SortValidator.java',
      ],
    }),
    javaMainPackageTemplatesBlock({
      // The challenge of a 401 points to the metadata of the protected resource.
      condition: generator => generator.authenticationTypeJwt || generator.authenticationTypeOauth2,
      templates: ['web/rest/ProtectedResourceMetadataResource.java'],
    }),
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipClient,
      templates: ['web/rest/ClientForwardController.java'],
    }),
  ],
  serverJavaConfigTest: [
    javaTestPackageTemplatesBlock({
      templates: [
        'config/CorsController.java',
        'config/CorsTest.java',
        'config/CorsWithoutOriginsTest.java',
        'config/DefaultEnvironmentTest.java',
        'config/JsonTypesConfigurationTest.java',
        'config/LoggingConfigurationIT.java',
        'config/LoggingConfigurationLevelsIT.java',
        'config/TlsIT.java',
      ],
    }),
  ],
  serverJavaSecurityTest: [
    javaTestPackageTemplatesBlock({
      templates: [
        'security/ManagementEndpointSensitivityIT.java',
        'security/PathSecurityRuleIT.java',
        'security/SecurityUtilsUnitTest.java',
        'security/SecurityHeaderFilterIT.java',
        'security/SecurityHeaderFilterTest.java',
        'security/TrustedProxyIT.java',
        'security/TestAuthenticationFetcher.java',
      ],
    }),
  ],
  serverJavaRestTest: [
    javaTestPackageTemplatesBlock({
      templates: [
        'web/rest/errors/ExceptionTranslatorIT.java',
        'web/rest/errors/ExceptionTranslatorTestController.java',
        'web/rest/errors/TestDTO.java',
        'web/rest/BlockingRoutesIT.java',
        'web/rest/SortValidatorTest.java',
        'test/util/TestUtil.java',
      ],
    }),
    javaTestPackageTemplatesBlock({
      condition: generator => !generator.skipClient,
      templates: ['web/rest/ClientForwardControllerIT.java'],
    }),
    javaTestResourceTemplatesBlock({
      // The index.html of the client the tests forward to
      condition: generator => !generator.skipClient,
      templates: ['static/index.html'],
    }),
  ],
  serverBuild: [
    {
      condition: generator => generator.buildTool === 'gradle',
      templates: [
        { file: 'settings.gradle' },
        { file: 'gradle.properties' },
        { file: 'gradle/micronaut.gradle' },
        { file: 'gradle/profile_dev.gradle' },
        { file: 'gradle/profile_prod.gradle' },
      ],
    },
    {
      condition: generator => generator.buildTool === 'gradle' && !!generator.enableSwaggerCodegen,
      templates: ['gradle/swagger.gradle'],
    },
    {
      condition: generator => generator.buildTool === 'maven',
      templates: [{ file: 'pom.xml' }],
    },
  ],
};

export function writeFiles() {
  return this.asWritingTaskGroup({
    async writeFiles({ application }) {
      return this.writeFiles({
        sections: serverFiles,
        context: application,
      });
    },
  });
}
