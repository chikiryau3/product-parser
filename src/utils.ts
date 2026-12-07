function getKeySafe(o: Record<string, any>, key: string) {
  return o && key in o && o[key];
}

/**
 * Merges two objects into a new object. If a key exists in both objects,
 * the value from the first object will be used. If a key exists in only one object,
 * the value from that object will be used. If a key exists in both objects and the values are objects,
 * the function will recursively merge the objects.
 *
 * @param o1 - The first object to merge.
 * @param o2 - The second object to merge.
 * @returns A new object that is the result of merging the input objects.
 * @throws Will throw an error if either `o1` or `o2` is not an object.
 */
export function mergeObjects(
  o1: Record<string, any>,
  o2: Record<string, any>,
  o3: Record<string, any>
) {
  return Object.keys({ ...o1, ...o2, ...o3 }).reduce((acc, key) => {
    if (typeof o1[key] === 'object') {
      acc[key] = mergeObjects(
        (o1 || {})[key],
        (o2 || {})[key],
        (o3 || {})[key]
      );
    } else {
      acc[key] =
        getKeySafe(o1, key) ||
        getKeySafe(o2, key) ||
        getKeySafe(o3, key) ||
        undefined;
    }
    return acc;
  }, {} as Record<string, any>);
}

export function resolveStaticUrl(resourceUrl: string, pageUrl: string) {
  try {
    // Преобразуем resourceUrl в абсолютный URL, если он относительный
    return new URL(resourceUrl, pageUrl).href;
  } catch (error) {
    // Если URL некорректный, возвращаем resourceUrl
    return resourceUrl;
  }
}
