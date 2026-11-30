import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';
import { javaMainPackageTemplatesBlock, javaTestPackageTemplatesBlock } from 'generator-jhipster/generators/java/support';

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
              // The access tokens of the identity provider: their roles, their audience.
              templates: ['security/oauth2/AudienceValidator.java', 'security/oauth2/ClaimsRolesFinder.java'],
            }),
            javaTestPackageTemplatesBlock({
              templates: ['security/oauth2/AccessTokenIT.java', 'security/oauth2/AudienceValidatorTest.java'],
            }),
            javaMainPackageTemplatesBlock({
              // The principal of a token, an access token or the token of the login cookie: its preferred_username, as in the
              // JHipster reference application.
              templates: ['security/oauth2/PreferredUsernameAuthenticationFactory.java'],
            }),
            javaMainPackageTemplatesBlock({
              // The issuer of a token in a monolith, whose login cookie is a token of the application; a microservice has Micronaut's issuer validator.
              condition: ctx => !ctx.applicationTypeMicroservice,
              templates: ['security/oauth2/IssuerValidator.java'],
            }),
            javaMainPackageTemplatesBlock({
              // The login through the identity provider and the logout, which a microservice, a resource server only, has not.
              condition: ctx => ctx.generateAuthenticationApi,
              templates: [
                'security/ApiLogoutController.java',
                'security/JHipsterOpenIdUserDetailsMapper.java',
                'security/JHipsterEndSessionEndpoint.java',
                'security/Logout.java',
                'security/oauth2/CallbackStateFilter.java',
                'security/CsrfCookieFilter.java',
                'security/CsrfCookieSecureListener.java',
                'security/LoginCookieCsrfTokenResolver.java',
                'security/LoginCookieCsrfTokenValidator.java',
                'web/rest/AccountResource.java',
                'web/rest/AuthInfoResource.java',
              ],
            }),
            javaTestPackageTemplatesBlock({
              condition: ctx => ctx.generateAuthenticationApi,
              templates: [
                'security/oauth2/CallbackStateFilterIT.java',
                'security/LoginCookieIT.java',
                'LoginCookieBehindProxyTest.java',
                'web/rest/AccountResourceIT.java',
                'web/rest/AuthInfoResourceIT.java',
              ],
            }),
          ],
          context: application,
        });
      },
    });
  }
}
