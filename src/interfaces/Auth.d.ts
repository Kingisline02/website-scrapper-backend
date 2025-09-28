import type { JwtPayload } from 'jsonwebtoken';
export interface CustomPayload extends JwtPayload {
    userId: string;
    email: string;
}
//# sourceMappingURL=Auth.d.ts.map