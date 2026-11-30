/**
 * The relationships of an entity a body does not write: the ones not marked persistable (the side that does not own a
 * relationship), ignored in a body and not repeated in the answer (backend parity contract).
 */
export const notPersistableRelationships = entity =>
  entity.relationships.filter(relationship => !relationship.persistableRelationship && !relationship.otherEntity?.builtIn);

/**
 * Makes each relationship read only for Jackson in the class of an entity, as rendered: read from a body no more,
 * still written in an answer. Throws when the declaration is not found.
 */
export const readOnlyRelationships = (content, relationships, file) => {
  for (const { propertyName } of relationships) {
    const pattern = new RegExp(`\\n([ \\t]*)(private\\s+(?:Set<\\w+>|\\w+)\\s+${propertyName}\\s*[;=])`);
    if (!pattern.test(content)) {
      throw new Error(`The declaration of ${propertyName} was not found in ${file}`);
    }
    content = content.replace(pattern, '\n$1@JsonProperty(access = JsonProperty.Access.READ_ONLY)\n$1$2');
  }
  if (relationships.length > 0 && !content.includes('import com.fasterxml.jackson.annotation.JsonProperty;')) {
    if (!content.includes('\nimport jakarta.persistence.*;')) {
      throw new Error(`The imports of ${file} were not found`);
    }
    content = content.replace(
      '\nimport jakarta.persistence.*;',
      '\nimport com.fasterxml.jackson.annotation.JsonProperty;\nimport jakarta.persistence.*;',
    );
  }
  return content;
};
