import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { javaMainPackageTemplatesBlock } from 'generator-jhipster/generators/java/support';

import { notPersistableRelationships, readOnlyRelationships } from '../../internal/entity-edits.js';

/**
 * The persistence of the entities in a SQL database: the sections of the class of each entity, partials of
 * generator-jhipster, its repository, and the queries of an entity with filter by its criteria.
 */
const entityFiles = {
  domain: [
    javaMainPackageTemplatesBlock({
      condition: data => !data.reactive,
      relativePath: '_entityPackage_/',
      templates: ['domain/_persistClass_.java.jhi.jakarta_persistence'],
    }),
    javaMainPackageTemplatesBlock({
      condition: data => !data.reactive && data.enableHibernateCache,
      relativePath: '_entityPackage_/',
      templates: ['domain/_persistClass_.java.jhi.hibernate_cache'],
    }),
  ],
  repository: [
    javaMainPackageTemplatesBlock({
      relativePath: '_entityPackage_/',
      templates: ['repository/_entityClass_Repository.java'],
    }),
  ],
  filtering: [
    javaMainPackageTemplatesBlock({
      condition: data => data.jpaMetamodelFiltering,
      relativePath: '_entityPackage_/',
      templates: ['service/criteria/_entityClass_Criteria.java', 'service/_entityClass_QueryService.java'],
    }),
  ],
};

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    // The partials of generator-jhipster write the content type of a blob from its own field.
    super(args, opts, { ...features, contentTypeFields: true });
  }

  async beforeQueue() {
    this.jhipsterTemplatesFolders.push(
      // For _persistClass_.java.jhi.hibernate_cache/_persistClass_.java.jhi.jakarta_persistence file
      this.fetchFromInstalledJHipster('spring-boot/generators/data-relational/templates'),
      // For _global_partials_entity_/field_validators file
      this.fetchFromInstalledJHipster('java/generators/domain/templates'),
    );
    await this.dependsOnJHipster('jhipster-micronaut:micronaut:bootstrap');
    await this.dependsOnBootstrap('java');
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      async writeFilteringFiles({ application }) {
        await this.writeFiles({
          blocks: [
            javaMainPackageTemplatesBlock({
              // The base of the query service of each entity with filter.
              condition: data => data.anyEntityJpaMetamodelFiltering,
              templates: ['service/QueryService.java'],
            }),
          ],
          context: application,
        });
      },
    });
  }

  get [BaseApplicationGenerator.WRITING_ENTITIES]() {
    return this.asWritingEntitiesTaskGroup({
      async writeEntityFiles({ application, entities }) {
        for (const entity of entities.filter(entity => !entity.skipServer && !entity.builtIn)) {
          await this.writeFiles({
            sections: entityFiles,
            context: { ...application, ...entity },
          });
        }
      },
    });
  }

  get [BaseApplicationGenerator.POST_WRITING_ENTITIES]() {
    return this.asPostWritingEntitiesTaskGroup({
      relationshipsOfTheEntityClass({ application, entities }) {
        // The class of the entity is written by the partials of generator-jhipster: a relationship not marked
        // persistable, the side that does not own it, is ignored in a body and not repeated in the answer.
        for (const entity of entities.filter(entity => !entity.skipServer && !entity.builtIn && !entity.reactive)) {
          const readOnly = notPersistableRelationships(entity);
          if (readOnly.length === 0) continue;
          const file = `${application.srcMainJava}${entity.entityAbsoluteFolder}domain/${entity.persistClass}.java`;
          this.editFile(file, content => readOnlyRelationships(content, readOnly, file));
        }
      },
    });
  }
}
