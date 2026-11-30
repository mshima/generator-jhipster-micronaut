# Backend parity samples

The applications of the backend parity with the JHipster reference application: the same requests are sent to the
JHipster reference application and to the Micronaut one generated from the same JDL, and compared answer by answer.

Each JDL is the one of a case of the parity probes, copied as it is:

- `monolith-jwt-errors.jdl`: the error responses and the successful operations (two probes, one application), without
  its `config(jhipster)` block, which the jdl generator of JHipster does not take;
- `monolith-jwt-no-client-cors.jdl`: CORS and OPTIONS;
- `microservice-oauth2.jdl`: the callers of a resource server;
- `monolith-jwt-jdl-entities.jdl`: the entities of the `jdl-entities` of generator-jhipster and every field validation,
  the application JDL of the case followed by its `field-validations.jdl`, whole: no variant, the blueprint generates
  every one of its 29 entities (custom entity packages, ids of every type, ids from a one-to-one, a String id given
  by the caller, required relationships with a cycle, DTOs, a filter, relationships to `User` and `Authority`).

`monolith-jwt-jdl-entities` is built and tested by the samples workflow, like the CI samples. The others are
disabled: no workflow builds them. Generate one by its name:

```bash
./cli/cli.cjs generate-sample monolith-jwt-errors
```
