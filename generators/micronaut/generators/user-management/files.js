/**
 * Copyright 2019-2026 the original author or authors from the JHipster project.
 *
 * This file is part of the JHipster project, see https://www.jhipster.tech/
 * for more information.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import {
  javaMainPackageTemplatesBlock,
  javaMainResourceTemplatesBlock,
  javaTestPackageTemplatesBlock,
} from 'generator-jhipster/generators/java/support';

const shouldSkipUserManagement = generator =>
  generator.skipUserManagement && (generator.applicationType !== 'monolith' || generator.authenticationType !== 'oauth2');

/**
 * The users of the application: the User and Authority entities, their repositories, services and resources, the account,
 * the authentication by the users of the database and the mails.
 */
export const userManagementFiles = {
  mailResources: [
    javaMainResourceTemplatesBlock({
      condition: generator => !generator.skipUserManagement,
      templates: [
        { file: 'templates/mail/activationEmail.html', renameTo: () => 'views/mail/activationEmail.html' },
        { file: 'templates/mail/creationEmail.html', renameTo: () => 'views/mail/creationEmail.html' },
        { file: 'templates/mail/passwordResetEmail.html', renameTo: () => 'views/mail/passwordResetEmail.html' },
      ],
    }),
    javaMainResourceTemplatesBlock({
      condition: generator => !generator.skipUserManagement,
      templates: [{ file: 'views/mail/testEmail.html', transform: false }],
    }),
  ],
  domain: [
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement || generator.authenticationTypeOauth2,
      templates: ['domain/Authority.java', 'domain/User.java'],
    }),
  ],
  repository: [
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement || generator.authenticationTypeOauth2,
      templates: ['repository/AuthorityRepository.java', 'repository/UserRepository.java'],
    }),
  ],
  security: [
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement || generator.authenticationTypeOauth2,
      templates: ['security/Logout.java', 'security/UserNotActivatedException.java'],
    }),
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement && generator.authenticationType !== 'oauth2',
      templates: ['security/PasswordEncoder.java', 'security/BcryptPasswordEncoder.java', 'security/DatabaseAuthenticationProvider.java'],
    }),
  ],
  service: [
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement,
      templates: [
        'service/dto/PasswordChangeDTO.java',
        'service/mapper/UserMapper.java',
        'service/MailSenderFactory.java',
        'service/MailService.java',
      ],
    }),
    javaMainPackageTemplatesBlock({
      condition: ctx => ctx.generateBuiltInUserEntity,
      renameTo: (data, file) =>
        file.replace('/UserDTO.java', `/${data.user.dtoClass}.java`).replace('/AdminUserDTO.java', `/${data.user.adminUserDto}.java`),
      templates: ['service/UserService.java', 'service/dto/UserDTO.java', 'service/dto/AdminUserDTO.java'],
    }),
    javaMainPackageTemplatesBlock({
      // The refusals of the registration and of the change of password.
      condition: generator => !generator.skipUserManagement && generator.authenticationType !== 'oauth2',
      templates: [
        'service/EmailAlreadyUsedException.java',
        'service/InvalidPasswordException.java',
        'service/UsernameAlreadyUsedException.java',
      ],
    }),
  ],
  rest: [
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement,
      templates: [
        'web/rest/errors/EmailAlreadyUsedException.java',
        'web/rest/errors/EmailNotFoundException.java',
        'web/rest/errors/InvalidPasswordException.java',
        'web/rest/errors/LoginAlreadyUsedException.java',
        'web/rest/vm/KeyAndPasswordVM.java',
        'web/rest/vm/LoginVM.java',
        'web/rest/vm/ManagedUserVM.java',
        'web/rest/UserResource.java',
      ],
    }),
    javaMainPackageTemplatesBlock({
      condition: generator => generator.generateBuiltInUserEntity,
      templates: ['web/rest/AuthorityResource.java', 'web/rest/PublicUserResource.java'],
    }),
    javaMainPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement || generator.authenticationTypeOauth2,
      templates: ['web/rest/AccountResource.java'],
    }),
  ],
  securityTest: [
    javaTestPackageTemplatesBlock({
      condition: generator => !shouldSkipUserManagement(generator) && generator.authenticationType !== 'oauth2',
      templates: ['security/DomainUserDetailsServiceIT.java'],
    }),
  ],
  serviceTest: [
    javaTestPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement,
      templates: ['service/mapper/UserMapperIT.java', 'service/MailServiceIT.java'],
    }),
    javaTestPackageTemplatesBlock({
      condition: generator => !shouldSkipUserManagement(generator),
      templates: ['service/UserServiceIT.java'],
    }),
  ],
  restTest: [
    javaTestPackageTemplatesBlock({
      condition: generator => !generator.skipUserManagement,
      templates: ['web/rest/AccountResourceIT.java', 'web/rest/UserResourceIT.java'],
    }),
    javaTestPackageTemplatesBlock({
      condition: generator => generator.generateBuiltInUserEntity,
      templates: ['web/rest/AuthorityResourceIT.java'],
    }),
    javaTestPackageTemplatesBlock({
      // It creates its users as the test of the user management does.
      condition: generator => generator.generateBuiltInUserEntity && !generator.skipUserManagement,
      templates: ['web/rest/PublicUserResourceIT.java'],
    }),
  ],
};
