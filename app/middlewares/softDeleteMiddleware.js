const queryMiddleware = [
  'count',
  'countDocuments',
  'find',
  'findOne',
  'findOneAndUpdate',
  'findOneAndDelete',
  'findOneAndRemove',
  'update',
  'updateOne',
  'updateMany'
];

export default function addSoftDeleteMiddleware(schema) {
  // Add pre middleware for query operations
  queryMiddleware.forEach((method) => {
    schema.pre(method, function () {
      if (this._includeDeleted) return;

      if (!this.getQuery().hasOwnProperty('isDeleted')) {
        this.where({ isDeleted: false });
      }
    });
  });

  schema.pre('aggregate', function () {
    if (this._includeDeleted) return;

    // prepend match stage to exclude deleted documents
    this.pipeline().unshift({ $match: { isDeleted: false } });
  });

  // Add `.withDeleted()` to query and aggregate chain
  schema.query.withDeleted = function () {
    this._includeDeleted = true;
    return this;
  };

  // Add `.withDeleted()` to query chain
  schema.query.withDeleted = function () {
    this._includeDeleted = true;
    return this;
  };
}