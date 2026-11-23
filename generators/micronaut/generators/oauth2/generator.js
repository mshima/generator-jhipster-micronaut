import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { javaMainPackageTemplatesBlock } from 'generator-jhipster/generators/java/support';

export default class extends BaseApplicationGenerator {
  async beforeQueue() {
    await this.dependsOnJHipster('jhipster-micronaut:micronaut:bootstrap');
    await this.dependsOnBootstrap('java');
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      async writeOauth2Files({ application }) {
        await this.writeFiles({
          blocks: [
            javaMainPackageTemplatesBlock({
              templates: [
                'security/ApiLogoutController.java',
                'security/JHipsterOpenIdUserDetailsMapper.java',
                'security/JHipsterEndSessionEndpoint.java',
              ],
            }),
          ],
          context: application,
        });
      },
    });
  }
}
