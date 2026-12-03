const re = /(?<=@).*/;

const decriptMessage = (url) => {
  const result = re.exec(url);
  if (result) {
    return result[0];
  }
  return result;
};

module.exports = decriptMessage;
