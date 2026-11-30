# Microservice stack samples

A JHipster Spring Boot gateway and a Micronaut microservice (this blueprint) deployed together with the docker-compose
generator of JHipster, tested end to end through the gateway, like the microservices samples of JHipster.

Each JDL declares two applications and a deployment:

- `gateway`: a Spring Boot gateway with an Angular client, which loads the microfrontend of `notes`
  (`microfrontends [notes]`);
- `notes`: a Micronaut microservice (`blueprints [generator-jhipster-micronaut]`) with an Angular microfrontend
  (`microfrontend true`), owning the entities `Note` and `Category`;
- a `docker-compose` deployment of both with the JHipster Registry (Eureka and the config server, whose central
  configuration gives both applications the same jwt secret key) and a PostgreSQL database for each application.

The two samples differ only by their end-to-end test framework:

- `microservice-stack-cypress.jdl`: Cypress;
- `microservice-stack-playwright.jdl`: Playwright.

`samples.json` generates them as a workspace (`workspaces` and `monorepository`): the gateway, the microservice and
the deployment in folders of their own, each application with the blueprints of its JDL. The microservice-stack
workflow builds the Docker images of both applications (`ci:e2e:package`), starts the deployment (`ci:e2e:prepare`)
and runs the end-to-end tests of both applications against the gateway (`ci:e2e:run`). Generate one by its name:

```bash
./cli/cli.cjs generate-sample microservice-stack-cypress
```
