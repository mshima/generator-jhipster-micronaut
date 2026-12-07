import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { getSpecificationBuildForType } from 'generator-jhipster/generators/server/support';
import { prepareSqlApplicationProperties } from 'generator-jhipster/generators/spring-boot/generators/data-relational/support';
import { mutateData } from 'generator-jhipster/utils';

import mnConstants from '../../../constants.cjs';

/** The field types jhipster-framework has a filter class for, named after the type. */
const FILTER_TYPES = [
  'String',
  'Integer',
  'Long',
  'Float',
  'Double',
  'BigDecimal',
  'LocalDate',
  'Instant',
  'ZonedDateTime',
  'Duration',
  'Boolean',
  'UUID',
];

/** The authorities of a comma separated authority of the JDL, like `ROLE_ADMIN,ROLE_MANAGER`. */
const authoritiesOf = authority =>
  String(authority ?? '')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean);

/** The longest text of a String field without a maxlength: the length of its column. */
const DEFAULT_STRING_MAXLENGTH = 255;

/** Whether a value of searchEngine asks for one. */
const isSearchEngine = value => Boolean(value) && value !== 'no';

/** The field types of a blob, which are not filtered. */
const BLOB_TYPES = ['byte[]', 'ByteBuffer'];

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    super(args, opts, { ...features, sbsBlueprint: true });
  }

  async beforeQueue() {
    await this.dependsOnBootstrap('server');
  }

  get [BaseApplicationGenerator.LOADING]() {
    return this.asLoadingTaskGroup({
      async preparingMicronaut({ applicationDefaults }) {
        applicationDefaults({
          backendTypeJavaAny: true,
          // Micronaut 5 requires Java 25.
          javaVersion: '25',
          javaCompatibleVersions: ['25'],
          hipster: 'jhipster_family_member_4',
          hipsterBugTrackerLink: 'https://github.com/jhipster/generator-jhipster-micronaut/issues?state=open',
          hipsterBugTrackerProductName: 'MHipster',
          hipsterHomePageProductName: 'MHipster',
          hipsterName: 'Micronaut Hipster',
          hipsterProductName: 'MHipster',
          hipsterProjectLink: 'https://github.com/jhipster/generator-jhipster-micronaut',
          // TODO Remove for v9.0.1
          temporaryDir: ({ buildTool }) => {
            switch (buildTool) {
              case 'maven':
                return 'target/';
              case 'gradle':
                return 'build/';
              default:
                return 'temp/';
            }
          },
          // TODO Remove for v9.0.1
          clientDistDir: ({ temporaryDir, buildTool }) => {
            switch (buildTool) {
              case 'maven':
                return `${temporaryDir}classes/static/`;
              case 'gradle':
                return `${temporaryDir}resources/main/static/`;
              default:
                return 'dist/';
            }
          },
        });
      },
    });
  }

  get [BaseApplicationGenerator.PREPARING]() {
    return this.asPreparingTaskGroup({
      refuseUnsupportedOptions() {
        // An option the blueprint does not implement is refused instead of generating a part of it. The application type
        // comes first: a gateway is reactive by default.
        const { applicationType, reactive, databaseType } = this.jhipsterConfig;
        if (applicationType === 'gateway') {
          throw new Error('applicationType is gateway: the blueprint has no gateway. Set applicationType to monolith or microservice.');
        }
        if (reactive) {
          throw new Error('reactive is true: the blueprint has no reactive application. Set reactive to false.');
        }
        if (databaseType && databaseType !== 'sql') {
          throw new Error(`databaseType is ${databaseType}: the blueprint supports SQL databases only. Set databaseType to sql.`);
        }
      },
      refuseUsersOfItsOwnWithOauth2({ application }) {
        if (!application.authenticationTypeOauth2) return;
        // With OAuth2 the users are the ones of the identity provider: the application keeps no user of its own, so an
        // entity cannot be related to User nor to Authority (backend parity contract, decision 8).
        const related = this.getExistingEntities()
          .filter(({ definition }) =>
            (definition.relationships ?? []).some(({ otherEntityName }) => ['user', 'authority'].includes(otherEntityName.toLowerCase())),
          )
          .map(({ name }) => name);
        if (related.length > 0 || this.jhipsterConfig.syncUserWithIdp) {
          throw new Error(
            `${related.length > 0 ? `The entities ${related.join(', ')} are related to User or Authority` : 'syncUserWithIdp is set'}: with OAuth2, by design, the application keeps no user of its own (the users are the ones of the identity provider), so neither an entity related to User or Authority nor syncUserWithIdp is supported. Relationships with User and Authority are supported with the JWT and session authentications.`,
          );
        }
        if (this.jhipsterConfig.skipUserManagement === false) {
          throw new Error(
            'skipUserManagement is false: with OAuth2 the users are the ones of the identity provider, so the application has no user management of its own (its users, their passwords, registration and administration). The user management of the blueprint is for the JWT and session authentications; with OAuth2 leave skipUserManagement unset or true.',
          );
        }
      },
      refuseSearchEngine() {
        // The blueprint has no working support of a search engine: refused instead of generating an application that
        // does not build.
        const searched = this.getExistingEntities()
          .filter(({ definition }) => isSearchEngine(definition.searchEngine))
          .map(({ name }) => name);
        if (isSearchEngine(this.jhipsterConfig.searchEngine) || searched.length > 0) {
          throw new Error(
            `${searched.length > 0 ? `The entities ${searched.join(', ')} have a search engine` : 'searchEngine is set'}: the blueprint supports no search engine yet. Set searchEngine to no.`,
          );
        }
      },
      sqlProperties({ application }) {
        if (application.databaseTypeSql) {
          prepareSqlApplicationProperties({ application });
        }
      },
      prepareForTemplates({ application }) {
        // Workaround
        application.MN_CONSTANTS = mnConstants;
        // Add liquibase h2 database references.
        application.liquibaseAddH2Properties = true;
        Object.assign(application, {
          useNpmWrapper: application.clientFrameworkAny && !application.skipClient,
        });
      },
    });
  }

  get [BaseApplicationGenerator.DEFAULT]() {
    return this.asDefaultTaskGroup({
      authorityAuthorities({ application, entities }) {
        // The authorities of the routes of the Authority entity, which its own resource is written with.
        const authority = entities.find(entity => entity.builtInAuthority);
        application.authorityWriteAuthorities = authority?.entityWriteAuthorities ?? [];
        application.authorityReadOnlyAuthorities = authority?.entityReadOnlyAuthorities ?? [];
      },
      relationships({ entities }) {
        for (const entity of entities) {
          entity.fieldsContainOwnerManyToMany = entity.relationships.some(rel => rel.ownerSide && rel.relationshipManyToMany);
        }
      },
      dtoRelationships({ entities }) {
        for (const entity of entities.filter(entity => !entity.builtIn && entity.dtoMapstruct && entity.restProperties)) {
          // The side that does not own a many-to-many is answered too, with the id of each record, and ignored when written.
          const inverseSides = entity.relationships.filter(
            relationship =>
              relationship.relationshipManyToMany &&
              !relationship.ownerSide &&
              relationship.otherEntity.dtoMapstruct &&
              relationship.otherEntity.primaryKey &&
              !entity.restProperties.includes(relationship),
          );
          entity.restProperties = [...entity.restProperties, ...inverseSides];
        }
      },
      filtering({ application, entities }) {
        // The filter of each field that is not a blob nor its content type, by the filter classes of jhipster-framework.
        for (const field of entities.flatMap(entity => entity.fields)) {
          const { fieldType } = field;
          field.filterableField = !BLOB_TYPES.includes(fieldType) && !field.transient && !field.contentTypeOf;
          if (!field.filterableField) continue;

          field.fieldJavaBuildSpecification = getSpecificationBuildForType(fieldType);
          field.propertyJavaFilterName = field.fieldName;
          field.propertyJavaFilterJavaBeanName = field.fieldInJavaBeanMethod;
          if (field.fieldIsEnum) {
            field.propertyJavaFilterType = `${fieldType}Filter`;
            field.propertyJavaCustomFilter = { type: `${fieldType}Filter`, superType: `Filter<${fieldType}>`, fieldType };
          } else if (FILTER_TYPES.includes(fieldType)) {
            field.propertyJavaFilterType = `${fieldType}Filter`;
          } else if (fieldType === 'LocalTime') {
            field.propertyJavaFilterType = `${fieldType}Filter`;
            field.propertyJavaCustomFilter = { type: `${fieldType}Filter`, superType: `RangeFilter<${fieldType}>`, fieldType };
          } else {
            field.propertyJavaFilterType = `Filter<${fieldType}>`;
          }
        }
        // A relationship is filtered by the id of the related entity.
        for (const relationship of entities.flatMap(entity => entity.relationships)) {
          const otherEntityPkField = relationship.otherEntity.primaryKey?.fields[0];
          if (!otherEntityPkField?.propertyJavaFilterType) continue;

          relationship.propertyJavaFilterType = otherEntityPkField.propertyJavaFilterType;
          relationship.propertyJavaFilterName = `${relationship.relationshipName}Id`;
          relationship.propertyJavaFilterJavaBeanName = `${relationship.relationshipNameCapitalized}Id`;
        }

        const serverEntities = entities.filter(entity => !entity.skipServer && !entity.builtIn);
        // The classes every filtered entity uses are written once, when an entity is filtered.
        application.anyEntityJpaMetamodelFiltering = serverEntities.some(entity => entity.jpaMetamodelFiltering);
        application.anyEntityFiltersCollectionRelationship = serverEntities.some(
          entity =>
            entity.jpaMetamodelFiltering &&
            entity.relationships.some(relationship => relationship.propertyJavaFilterType && relationship.collection),
        );
        for (const entity of serverEntities) {
          // The filters of the criteria of an entity: its fields, then its relationships.
          entity.entityJavaFilterableProperties = [
            ...entity.fields.filter(field => field.filterableField),
            ...entity.relationships.filter(relationship => relationship.propertyJavaFilterType),
          ];
          const customFilters = entity.fields.map(field => field.propertyJavaCustomFilter).filter(Boolean);
          entity.entityJavaCustomFilters = customFilters.filter(
            (filter, index) => customFilters.findIndex(other => other.type === filter.type) === index,
          );
        }
      },
    });
  }

  get [BaseApplicationGenerator.PREPARING_EACH_ENTITY_FIELD]() {
    return this.asPreparingEachEntityFieldTaskGroup({
      blobValidators({ field }) {
        const rules = field.fieldValidateRules ?? [];
        const textBlob = field.blobContentTypeText || field.fieldTypeBlobContent === 'text';
        if (field.fieldType !== 'byte[]' && !field.fieldTypeBytes && !textBlob) return;
        // generator-jhipster writes no rule for a blob: a required one is not null, and the rules of the bytes of a
        // blob of a file are the size of its bytes.
        const validators = rules.includes('required') ? ['@NotNull'] : [];
        const size = textBlob
          ? []
          : [
              rules.includes('minbytes') ? `min = ${field.fieldValidateRulesMinbytes}` : undefined,
              rules.includes('maxbytes') ? `max = ${field.fieldValidateRulesMaxbytes}` : undefined,
            ].filter(Boolean);
        if (size.length > 0) {
          validators.push(`@Size(${size.join(', ')})`);
        }
        if (validators.length > 0) {
          field.javaFieldValidatorsPartial = `${validators.join('\n    ')}\n`;
        }
      },
    });
  }

  get [BaseApplicationGenerator.PREPARING_EACH_ENTITY]() {
    return this.asPreparingEachEntityTaskGroup({
      // To be removed once generator-jhipster prepares this value itself. It runs before the fields are prepared, so
      // the validations of the server and of the client are derived from it.
      defaultStringMaxlength({ entity }) {
        if (entity.builtIn) return;
        for (const field of entity.fields) {
          const rules = field.fieldValidateRules ?? [];
          if (field.fieldType !== 'String' || field.id || rules.includes('maxlength')) continue;
          if (Number(field.fieldValidateRulesMinlength ?? 0) > DEFAULT_STRING_MAXLENGTH) continue;

          field.fieldValidate = true;
          field.fieldValidateRules = [...rules, 'maxlength'];
          field.fieldValidateRulesMaxlength = DEFAULT_STRING_MAXLENGTH;
        }
      },
      entityAuthorities({ entity }) {
        // The authorities of the routes of an entity: the ones of entityAuthority (@EntityAuthority of the JDL, ROLE_ADMIN
        // for an admin entity) write and read, the ones of entityReadAuthority (@EntityReadAuthority) only read. Without
        // them, any authenticated user.
        const writeAuthorities = authoritiesOf(entity.entityAuthority);
        const readAuthorities = [...new Set([...writeAuthorities, ...authoritiesOf(entity.entityReadAuthority)])];
        mutateData(entity, {
          __override__: false,
          entityWriteAuthorities: writeAuthorities,
          entityReadAuthorities: readAuthorities,
          // The authorities that read only, which the tests check refused on the writes.
          entityReadOnlyAuthorities: readAuthorities.filter(name => !writeAuthorities.includes(name)),
        });
      },
      authorityClient({ application, entity }) {
        if (entity.builtInAuthority) {
          // generator-jhipster generates the client of the Authority entity, which the user management screens read,
          // for the JHipster reference application only.
          entity.skipClient =
            (application.clientFrameworkReact || application.clientFrameworkVue) && application.applicationTypeMicroservice;
        }
      },
    });
  }
}
