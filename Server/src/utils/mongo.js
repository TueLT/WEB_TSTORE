const stripMongoFields = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripMongoFields);
  }

  if (!value || typeof value !== 'object') {
    return value;
  }

  const source =
    typeof value.toObject === 'function'
      ? value.toObject({ depopulate: true, getters: false, virtuals: false })
      : value;

  return Object.entries(source).reduce((accumulator, [key, itemValue]) => {
    if (key === '_id' || key === '__v') {
      return accumulator;
    }

    accumulator[key] = stripMongoFields(itemValue);
    return accumulator;
  }, {});
};

module.exports = {
  stripMongoFields,
};
