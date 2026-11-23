import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { javaMainPackageTemplatesBlock } from 'generator-jhipster/generators/java/support';

/**
 * The authentication by a JWT of the application: the login that answers the token of a user of the database.
 */
export default class extends BaseApplicationGenerator {
  async beforeQueue() {
    await this.dependsOnJHipster('jhipster-micronaut:micronaut:bootstrap');
    await this.dependsOnBootstrap('java');
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      async writeJwtFiles({ application }) {
        await this.writeFiles({
          blocks: [
            javaMainPackageTemplatesBlock({
              // The login authenticates the users of the application: without them there is no one to log in.
              condition: data => data.generateUserManagement,
              templates: ['web/rest/UserJWTController.java'],
            }),
          ],
          context: application,
        });
      },
    });
  }
}
