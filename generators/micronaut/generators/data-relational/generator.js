import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { javaMainPackageTemplatesBlock } from 'generator-jhipster/generators/java/support';

/**
 * The persistence of the entities in a SQL database: the sections of the class of each entity, partials of
 * generator-jhipster, and its repository.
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
}
