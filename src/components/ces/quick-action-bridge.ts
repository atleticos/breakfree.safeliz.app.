let pendingMealPhoto: File | null = null;

export function queueMealPhoto(file: File) {
  pendingMealPhoto = file;
}

export function takeMealPhoto() {
  const file = pendingMealPhoto;
  pendingMealPhoto = null;
  return file;
}