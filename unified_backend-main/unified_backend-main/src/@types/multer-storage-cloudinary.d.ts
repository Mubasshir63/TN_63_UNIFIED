declare module 'multer-storage-cloudinary' {
    import { StorageEngine } from 'multer';
    import { v2 as cloudinary } from 'cloudinary';

    interface Options {
        cloudinary: typeof cloudinary;
        params?: {
            folder?: string;
            format?: string | ((req: any, file: any) => Promise<string> | string);
            public_id?: (req: any, file: any) => string;
            resource_type?: string;
            allowed_formats?: string[];
            transformation?: any[];
            [key: string]: any;
        } | ((req: any, file: any) => any);
    }

    export class CloudinaryStorage implements StorageEngine {
        constructor(options: Options);
        _handleFile(req: any, file: any, callback: (error?: any, info?: any) => void): void;
        _removeFile(req: any, file: any, callback: (error: Error | null) => void): void;
    }
}
