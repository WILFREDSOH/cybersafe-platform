export interface LoginRequest{
    email: string
    password: string
}

export interface RegisterRequest{
    email: string
    password: string
    first_name: string
    last_name: string
}

export interface TokenResponse{
    access_token: string
    token_type: string
}

export interface User{
    id: number
    email: string
    first_name: string
    last_name: string
}