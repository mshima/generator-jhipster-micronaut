import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { getJdbcUrl } from 'generator-jhipster/generators/spring-boot/generators/data-relational/support';
import { mutateData } from 'generator-jhipster/utils';

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    super(args, opts, {
      ...features,

      sbsBlueprint: true,
    });
  }

  get [BaseApplicationGenerator.PREPARING]() {
    return this.asPreparingTaskGroup({
      customizeDockerServices({ application }) {
        application.dockerServices.push('app');
      },
    });
  }

  get [BaseApplicationGenerator.POST_PREPARING]() {
    return this.asPostPreparingTaskGroup({
      dockerEnvironment({ application }) {
        const {
          dockerApplicationEnvironment,
          databaseTypeSql,
          prodDatabaseType,
          prodDatabaseTypeMysql,
          prodDatabaseTypeMariadb,
          baseName,
        } = application;

        mutateData(dockerApplicationEnvironment, {
          _JAVA_OPTIONS: '-Xmx512m -Xms256m',
          // The OpenAPI document (api-docs, for administrators only) and the sample secrets (application-secret-samples.yml),
          // as the JHipster reference application: for development and tests only, give your own in production
          MICRONAUT_ENVIRONMENTS: 'prod,api-docs,secret-samples',
        });
        if (application.serviceDiscoveryEureka) {
          // The JHipster Registry: the Eureka server, and the config server of bootstrap.yml, which gives the central
          // configuration of the deployment, the jwt secret key shared with the gateway included.
          const jhipsterRegistryUrl = 'http://admin:$${jhipster.registry.password}@jhipster-registry:8761/';
          mutateData(dockerApplicationEnvironment, {
            EUREKA_CLIENT_DEFAULT_ZONE: `${jhipsterRegistryUrl}eureka`,
            SPRING_CLOUD_CONFIG_URI: `${jhipsterRegistryUrl}config`,
          });
        }
        if (databaseTypeSql) {
          const databaseName = prodDatabaseTypeMysql || prodDatabaseTypeMariadb ? baseName.toLowerCase() : baseName;
          // The host of the database is its service: its name in the docker compose files of the application,
          // `<application>-<service>` in a deployment, as for the JHipster reference application.
          const addDatabaseEnvironment = (environment, hostPrefix) =>
            mutateData(environment, {
              JDBC_URL: getJdbcUrl(prodDatabaseType, { hostname: `${hostPrefix}${prodDatabaseType}`, databaseName }),
              JDBC_USERNAME: application.prodDatabaseUsername,
              JDBC_PASSWORD: application.prodDatabasePassword,
            });
          addDatabaseEnvironment(dockerApplicationEnvironment, '');
          addDatabaseEnvironment(application.dockerDeploymentEnvironment, application.dockerDeploymentServicePrefix);
        }
        if (application.cacheProviderRedis) {
          // generator-jhipster gives the cache environment to the JHipster reference application only.
          mutateData(dockerApplicationEnvironment, {
            JHIPSTER_CACHE_REDIS_SERVER: 'redis://redis:6379',
            JHIPSTER_CACHE_REDIS_CLUSTER: false,
          });
        }
        if (application.authenticationTypeOauth2 && application.applicationTypeMicroservice) {
          // A resource server: the issuer of the access tokens, its keys found by its OpenID configuration.
          mutateData(dockerApplicationEnvironment, {
            MICRONAUT_SECURITY_OAUTH2_CLIENTS_OIDC_OPENID_ISSUER: 'http://keycloak:9080/realms/jhipster',
          });
        } else if (application.authenticationTypeOauth2) {
          mutateData(dockerApplicationEnvironment, {
            MICRONAUT_SECURITY_OAUTH2_CLIENTS_OIDC_OPENID_ISSUER: 'http://keycloak:9080/realms/jhipster',
            MICRONAUT_SECURITY_OAUTH2_CLIENTS_OIDC_CLIENT_ID: 'web_app',
            MICRONAUT_SECURITY_OAUTH2_CLIENTS_OIDC_CLIENT_SECRET: 'web_app',
          });
        }
      },
    });
  }
}
