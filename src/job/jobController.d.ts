import type { Request, Response } from 'express';
export declare const createScrapingJob: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getAllJobs: (req: Request, res: Response) => Promise<void>;
export declare const getUserJobs: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteScrapingJob: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const downloadJobResult: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=jobController.d.ts.map