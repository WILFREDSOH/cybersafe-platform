const API_URL = (
    import.meta.env.VITE_API_URL ??
    'http://localhost:8000/api/v1'
).replace(/\/+$/, '')

export class ApiError extends Error{
    readonly status: number

    constructor(message: string, status: number){
        super(message)
        this.name = 'ApiError'
        this.status = status
    }
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string,
): Promise<T>{
    const headers = new Headers(options.headers)

    if (options.body && !headers.has('Content-Type')){
        headers.set('Content-Type', 'application/json')
    }

    if (token){
        headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    })

    if(!response.ok){
        const data = await response.json().catch(() => null)

        const message =
            typeof data?.detail === 'string'
              ? data.detail
              : `Erreur API (${response.status})`

        throw new ApiError(message, response.status)
    }

    return (await response.json()) as T
}