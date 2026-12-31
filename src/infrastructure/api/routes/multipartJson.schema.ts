import { z } from 'zod';

// Em multipart/form-data, listas chegam como texto JSON. Converte antes de validar;
// texto inválido vira valor inválido e cai no 400 do zod, não num 500 do JSON.parse.
export const jsonField = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => {
    if (typeof value !== 'string') {
      return value;
    }

    try {
      return JSON.parse(value);
    } catch {
      return Symbol('invalid-json');
    }
  }, schema);
