import BaseApplicationGenerator from 'generator-jhipster/generators/base-application';

export default class extends BaseApplicationGenerator {
  constructor(args, opts, features) {
    super(args, opts, { ...features, sbsBlueprint: true });
  }

  get [BaseApplicationGenerator.POST_WRITING]() {
    return this.asPostWritingTaskGroup({
      customizeReactForMicronaut({ application: { authenticationTypeJwt, clientSrcDir } }) {
        if (authenticationTypeJwt) {
          // authentication api
          this.editFile(`${clientSrcDir}app/shared/reducers/authentication.spec.ts`, content =>
            content.replaceAll("headers: { authorization: 'Bearer ", "data: { access_token: '"),
          );
          this.editFile(`${clientSrcDir}app/shared/reducers/authentication.ts`, content =>
            content
              .replace('const bearerToken = response?.headers?.authorization;', 'const jwt = response?.data?.access_token;')
              .replace("bearerToken?.startsWith('Bearer ')", 'jwt')
              .replace('const jwt = bearerToken.slice(7, bearerToken.length);', ''),
          );
        }
      },
    });
  }
}
