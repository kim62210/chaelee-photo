import { hash, verify } from '@node-rs/argon2';

const memoryCost = 19_456;
const timeCost = 2;
const outputLen = 32;
const parallelism = 1;

export function validatePasswordStrength(password: string) {
  return (
    password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
  );
}

export async function hashPassword(password: string) {
  return hash(password, {
    memoryCost,
    timeCost,
    outputLen,
    parallelism,
  });
}

export async function verifyPassword(hashValue: string, password: string) {
  return verify(hashValue, password);
}
