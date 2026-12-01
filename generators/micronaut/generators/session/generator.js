import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { javaMainPackageTemplatesBlock, javaTestPackageTemplatesBlock } from 'generator-jhipster/generators/java/support';

/**
 * The authentication by a session of the server: the login of a form keeps the user in the session, whose cookie
 * authenticates the next requests, each change checked against a CSRF token; asked for, the login is remembered by a
 * cookie of its own, kept in the database, which the account lists; the sessions of a user are indexed, to end them
 * when the user's credentials or authorities change.
 */
export default class extends BaseApplicationGenerator {
  async beforeQueue() {
    await this.dependsOnJHipster('jhipster-micronaut:micronaut:bootstrap');
    await this.dependsOnBootstrap('java');
  }

  get [BaseApplicationGenerator.WRITING]() {
    return this.asWritingTaskGroup({
      async writeSessionFiles({ application }) {
        await this.writeFiles({
          blocks: [
            javaMainPackageTemplatesBlock({
              templates: ['security/CsrfCookieFilter.java', 'security/CsrfCookieSecureListener.java', 'security/CsrfRefusal.java'],
            }),
            javaTestPackageTemplatesBlock({
              templates: ['security/CsrfIT.java', 'LoginCookieBehindProxyTest.java'],
            }),
            javaMainPackageTemplatesBlock({
              // The login authenticates the users of the application: without them there is no one to log in, nor
              // to remember.
              condition: data => data.generateUserManagement,
              templates: [
                'web/rest/AuthenticationResource.java',
                'domain/PersistentToken.java',
                'repository/PersistentTokenRepository.java',
                'security/RememberMeService.java',
                'security/RememberMeAuthenticationFetcher.java',
                'security/RememberMeCookieFilter.java',
                'web/rest/AccountSessionResource.java',
                'security/UserSessions.java',
              ],
            }),
            javaTestPackageTemplatesBlock({
              condition: data => data.generateUserManagement,
              templates: [
                'web/rest/AuthenticationResourceIT.java',
                'security/RememberMeIT.java',
                'security/RememberMeCookieIT.java',
                'security/RememberMeBehindProxyIT.java',
                'security/RememberMeClientAddressHeaderIT.java',
                'web/rest/AccountSessionResourceIT.java',
                'security/UserSessionsIT.java',
              ],
            }),
          ],
          context: application,
        });
      },
    });
  }
}
