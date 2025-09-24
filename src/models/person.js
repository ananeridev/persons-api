class Person {
  constructor(id, firstName, lastName, createdAt = null, updatedAt = null) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static fromDbRow(row) {
    return new Person(
      row.id,
      row.first_name,
      row.last_name,
      row.created_at,
      row.updated_at
    );
  }

  toJSON() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Person;
