import HerokuGenerator from 'generator-jhipster/generators/heroku';
import { createBase64Secret } from 'generator-jhipster/utils';

export default class extends HerokuGenerator {
  constructor(args, opts, features) {
    super(args, opts, {
      ...features,
      sbsBlueprint: true,
      checkBlueprint: true,
    });
  }

  get [HerokuGenerator.INITIALIZING]() {
    return this.asInitializingTaskGroup({
      async initializingTemplateTask() {},
    });
  }

  get [HerokuGenerator.DEFAULT]() {
    return this.asDefaultTaskGroup({
      async configureLoginCookieSecret({ application }) {
        // The OAuth2 monolith signs the cookie of its login with the JWT secret, which the prod environment has not (its
        // sample is in application-secret-samples.yml): JHipster sets it for a JWT application only.
        if (!this.hasHerokuCli || !application.authenticationTypeOauth2 || application.applicationTypeMicroservice) return;
        await this.setHerokuConfigIfMissing(
          'JHIPSTER_SECURITY_AUTHENTICATION_JWT_BASE64_SECRET',
          createBase64Secret(64, this.options.reproducibleTests),
          { secret: true },
        );
      },
    });
  }
}
