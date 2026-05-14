import client from './client';
import type { AuthResponse, LoginInput, RegisterInput, User } from '../types/auth';

export async function login(input: LoginInput): Promise<AuthResponse> {
  const { data } = await client.post<AuthResponse>('/auth/login', input);
  return data;
}

export async function register(input: RegisterInput): Promise<AuthResponse> {
  const { data } = await client.post<AuthResponse>('/auth/register', input);
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await client.get<User>('/auth/me');
  return data;
}

export async function logout(): Promise<void> {
  await client.post('/auth/logout');
}
