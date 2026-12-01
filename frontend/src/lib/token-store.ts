const TOKEN_KEY = 'secureflow.token'
let memoryToken: string | null = null

export function getToken(): string | null {
  if (memoryToken) return memoryToken
  if (typeof window === 'undefined') return null
  memoryToken = window.sessionStorage.getItem(TOKEN_KEY)
  return memoryToken
}

export function setToken(token: string): void {
  memoryToken = token
  window.sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  memoryToken = null
  if (typeof window !== 'undefined') window.sessionStorage.removeItem(TOKEN_KEY)
}
