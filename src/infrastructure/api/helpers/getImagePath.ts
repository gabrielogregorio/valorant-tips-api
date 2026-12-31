import { PUBLIC_URL } from '../config/envs';

export const getImagePath = (image: string) => {
  if (image.startsWith('https://') || image.startsWith('http://')) {
    return image;
  }

  return `${PUBLIC_URL}${image}`;
};
