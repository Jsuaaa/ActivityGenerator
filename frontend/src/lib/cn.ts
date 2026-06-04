type ClassValue = string | false | null | undefined

export const cn = (...xs: ClassValue[]): string => xs.filter(Boolean).join(' ')
