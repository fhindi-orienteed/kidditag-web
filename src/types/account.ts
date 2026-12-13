export interface Account {
    id: number;
    name: string | null;
    status: string;
    createdAt: string;
    updatedAt: string;
    users: User[];
    _count: {
        users: number;
        tags: number;
        children?: number;
    };
}


export interface User {
    id: number;
    accountId: number;
    name: string | null;
    firstName?: string | null;
    lastName?: string | null;
    userName: string;
    email: string | null;
    phoneNumber?: string | null;
    mobileNumber?: string | null;
    street?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    country?: string | null;
    role: string;
    isVerified: boolean;
    isTwoFactorEnabled?: boolean;
    createdAt: string;
}
