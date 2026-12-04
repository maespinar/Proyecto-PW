import { randomUUID } from 'node:crypto'

export const nuevoId = (prefijo) => `${prefijo}-${randomUUID()}`
export const nuevoToken = () => randomUUID().replaceAll('-', '')
