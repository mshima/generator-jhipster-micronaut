import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    super(args, opts, { ...features, sbsBlueprint: true });
  }

  get [BaseApplicationGenerator.POST_WRITING]() {
    return this.asPostWritingTaskGroup({
      customizeAngularForMicronaut({ application: { authenticationTypeJwt, clientSrcDir } }) {
        if (authenticationTypeJwt) {
          // authentication api
          this.editFile(`${clientSrcDir}app/core/auth/auth-jwt.service.ts`, content => content.replaceAll('id_token', 'access_token'));
          this.editFile(`${clientSrcDir}app/core/auth/auth-jwt.service.spec.ts`, content => content.replaceAll('id_token', 'access_token'));
        }
      },
    });
  }
}
