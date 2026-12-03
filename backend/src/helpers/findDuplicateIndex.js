const findDuplicateIndex = (items, fnKey) => {
  //construir un map() con la key siendo lo que extrae la fnKey y el valor el index
  const found = new Map();
  for (let i = 0; i < items.length; i++) {
    //recorrer la lista extrayendo el campo segun fnKey
    const key = fnKey(items[i]); // extrae el campo que indica la fn anonima del parametro
    if (found.has(key)) {
      return { duplicatedIndex: i, value: key };
    }
    //si no hay duplicado agrega al map
    found.set(key, i);
  }
  return null;
};

module.exports = findDuplicateIndex;
