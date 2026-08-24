export interface LoginFormData {
    email: string;
    password: string;
}

export interface RegisterFormData {
    email: string;
    username: string;
    first_name: string;
    last_name: string;
    password: string;
    confirm_password: string;
}

export interface ForgotPasswordFormData {
    email: string;
}

export interface ResetPasswordFormData {
    uid: string;
    token: string;
    new_password: string;
    confirm_password: string;
}