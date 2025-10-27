// URL
export const storeImage = (key, data) => {
  if (data) {
    sessionStorage.setItem(key, data);
  } else {
    sessionStorage.removeItem(key);
  }
};

// URL(base64) =atob> decodedData => Blob
export const getImage = (key) => {
  const base64data = sessionStorage.getItem(key);
  if (base64data) {
    const dataParts = base64data.split(';base64,');
    const contentType = dataParts[0].split(':')[1];
    const base64String = dataParts[1];

    const decodedData = window.atob(base64String);
    const arrayBuffer = new ArrayBuffer(decodedData.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < decodedData.length; i++) {
      uint8Array[i] = decodedData.charCodeAt(i);
    }

    const restoredBlob = new Blob([uint8Array], { type: contentType });
    return restoredBlob;
  }
  return null;
};

export default {
  storeImage,
  getImage,
};
