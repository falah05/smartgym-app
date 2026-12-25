export interface User {
  id: string;
  username: string;
  fullName: string;
  age: number;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

// Penyimpanan Data User di state/localstorage
export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  age: number;
}

export function toAuthUser(user: User): AuthUser {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    age: user.age,
  };
}
