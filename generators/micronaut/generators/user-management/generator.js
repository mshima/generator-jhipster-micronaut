import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';

import { userManagementFiles } from './files.js';

export default class extends BaseApplicationGenerator {
  async beforeQueue() {
    // For the mail templates.
    this.jhipsterTemplatesFolders.push(this.fetchFromInstalledJHipster('spring-boot/templates'));
    await this.dependsOnJHipster('jhipster-micronaut:micronaut:bootstrap');
    await this.dependsOnBootstrap('java');
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      async writeUserManagementFiles({ application }) {
        await this.writeFiles({
          sections: userManagementFiles,
          context: application,
        });
      },
    });
  }
}
